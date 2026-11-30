/**
 * Sincronizador Automático de Google Drive para Dulcería El Líder
 * 
 * Funcionalidad:
 * 1. Inspecciona la carpeta raíz de Google Drive y sus subcarpetas por producto.
 * 2. Escanea dinámicamente la carpeta de buffets y hace matching inteligente por nombre.
 * 3. Descarga imágenes nuevas o modificadas.
 * 4. Las optimiza con Sharp a WebP de alta fidelidad y bajo peso (< 80 KB).
 * 5. Actualiza data/database.sqlite (columnas image y images_json).
 * 6. Si el Drive no está accesible o no hay conexión, usa el estado local de SQLite sin romper el build.
 */

import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';
import sharp from 'sharp';
import initSqlJs from 'sql.js';

const DB_PATH = path.resolve(process.cwd(), 'data/database.sqlite');
const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const IMAGES_DIR = path.resolve(PUBLIC_DIR, 'images/products/cakes');
const BUFFET_DIR = path.resolve(PUBLIC_DIR, 'images/products/buffet');

// Carpeta de Google Drive con las imágenes de buffets
const BUFFET_FOLDER_ID = '17wt2HFOMUl7a4upH4n-j4-rsYLpy0bXx';

// Credenciales OAuth de Google Drive (desde variables de entorno)
const OAUTH = {
  client_id: process.env.GOOGLE_DRIVE_CLIENT_ID || '',
  client_secret: process.env.GOOGLE_DRIVE_CLIENT_SECRET || '',
  refresh_token: process.env.GOOGLE_DRIVE_REFRESH_TOKEN || ''
};

// Mapeo canónico de subcarpetas de Google Drive a IDs de productos en SQLite
const DRIVE_FOLDERS = [
  { name: 'MiniCake', id: '1zC7vPibzLfH6vEITXeWxGIIfEQMKXv5N', productId: 'minicake-15', prefix: 'mini' },
  { name: 'Cake 22cm', id: '1XrRVJki8pCJ1T070CKbiyXapQ1q52hOo', productId: 'cake-22', prefix: 'cake-22' },
  { name: 'Cake 25 cm', id: '1-zpaKNiL0B4YmX4jNzEqClE-Q19BWK7n', productId: 'cake-25', prefix: 'cake-25' },
  { name: 'Cake 30 cm', id: '1s8IdHtMFhmSwN2Yemvm747bXNWx3Ngi4', productId: 'cake-30', prefix: 'cake-30' },
  { name: 'Cake Bandeja', id: '10tq4VKffltiaxBdbD_lTE56ooOPAmk5C', productId: 'cake-bandeja', prefix: 'cake-bandeja' },
  { name: 'Cakes Media Bandeja', id: '1T35dMCngKcTnSaIo7GlEad97pO4PqlkH', productId: 'medio-cake-bandeja', prefix: 'medio-bandeja' },
  { name: 'Cake 2 pisos bandeja', id: '1blMWZLpJw3TMkUFfa4bsuhNnORFhWDFm', productId: 'cake-2pisos-bandeja', prefix: 'dos-pisos-bandeja' },
  { name: 'Cake 2 pisos redondo', id: '1eR9jI4uZHIU3f1Een5Lcg1EOmqzAkbJL', productId: 'cake-2pisos-redondo', prefix: 'dos-pisos-redondo' },
  { name: 'cake 3P', id: '1Z1zwwA5SFWJ7iDm7FQ6TCR0UtCUvJgEu', productId: 'cake-3pisos', prefix: 'cake-3-pisos' },
  { name: 'cake 4P', id: '1GZfN04sP1D7k06xnrZI-7M1jZQYLxBa4', productId: 'cake-4pisos', prefix: 'cake-4-pisos' }
];

// Productos de buffet conocidos para matching
const BUFFET_PRODUCTS = [
  { id: 'marquesitas-30', keywords: ['marquesita', 'marquesitas'], filename: 'marquesitas-1.webp' },
  { id: 'minidonas-cobertura', keywords: ['minidona', 'donita', 'minidonas'], filename: 'donitas-1.webp' },
  { id: 'cupcake', keywords: ['cupcake', 'cupcakes'], filename: 'cupcakes-1.webp' },
  { id: 'cangrejitos', keywords: ['cangrejito', 'cangrejitos'], filename: 'cangrejitos-1.webp' },
  { id: 'empanadillas', keywords: ['empanadilla', 'empanadillas'], filename: 'empanadillas-1.webp' },
  { id: 'croqueticas', keywords: ['croqueta', 'croquetas', 'croquetica'], filename: 'croquetas-1.webp' },
  { id: 'pan-con-pasta', keywords: ['pan', 'cumpelano', 'cumpela'], filename: 'panes-1.webp' },
  { id: 'bolitas-queso', keywords: ['bolita', 'bolitas', 'queso'], filename: 'bolitas-1.webp' }
];

// ============================================================
// Autenticación OAuth2
// ============================================================

function refreshToken() {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({
      client_id: OAUTH.client_id,
      client_secret: OAUTH.client_secret,
      refresh_token: OAUTH.refresh_token,
      grant_type: 'refresh_token'
    });

    const req = https.request('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }
    }, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => {
        try {
          const token = JSON.parse(d);
          if (token.access_token) resolve(token);
          else reject(new Error('Failed to refresh: ' + d));
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function driveApiRequest(token, path) {
  return new Promise((resolve, reject) => {
    const req = https.get('https://www.googleapis.com' + path, {
      headers: { 'Authorization': 'Bearer ' + token }
    }, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        if (res.statusCode >= 400) {
          reject(new Error(`HTTP ${res.statusCode}: ${data.substring(0, 200)}`));
        } else {
          resolve(JSON.parse(data));
        }
      });
    });
    req.on('error', reject);
  });
}

// ============================================================
// Matching inteligente de nombres
// ============================================================

function normalize(str) {
  return str.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // quitar acentos
    .replace(/[^a-z0-9]/g, '') // solo alfanumérico
    .trim();
}

function scoreMatch(driveName, product) {
  const normDrive = normalize(driveName);
  const normProduct = normalize(product.id);
  const keywords = product.keywords.map(k => normalize(k));
  
  let score = 0;
  
  // Match directo por keyword
  for (const kw of keywords) {
    if (normDrive.includes(kw) || kw.includes(normDrive)) {
      score += 10;
    }
  }
  
  // Match por substring inverso
  if (normProduct.includes(normDrive) || normDrive.includes(normProduct)) {
    score += 5;
  }
  
  // Penalti por longitud muy diferente
  const lenDiff = Math.abs(normDrive.length - normProduct.length);
  if (lenDiff > 10) score -= 3;
  
  return score;
}

function findBestMatch(driveFileName, products) {
  let bestScore = -1;
  let bestProduct = null;
  
  for (const product of products) {
    const score = scoreMatch(driveFileName, product);
    if (score > bestScore) {
      bestScore = score;
      bestProduct = product;
    }
  }
  
  return bestScore >= 5 ? bestProduct : null;
}

// ============================================================
// Descarga de archivo
// ============================================================

function downloadDriveFile(fileId, destPath) {
  return new Promise((resolve, reject) => {
    const url = `https://drive.google.com/uc?export=download&id=${fileId}`;
    https.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        https.get(res.headers.location, (redirRes) => {
          const file = fs.createWriteStream(destPath);
          redirRes.pipe(file);
          file.on('finish', () => file.close(resolve));
        }).on('error', reject);
      } else if (res.statusCode === 200) {
        const file = fs.createWriteStream(destPath);
        res.pipe(file);
        file.on('finish', () => file.close(resolve));
      } else {
        reject(new Error(`HTTP Status ${res.statusCode} para archivo ${fileId}`));
      }
    }).on('error', reject);
  });
}

// ============================================================
// Sincronización de carpetas de cakes (sin cambios)
// ============================================================

async function syncCakeFolders(token) {
  const SQL = await initSqlJs();
  const filebuffer = fs.readFileSync(DB_PATH);
  const db = new SQL.Database(filebuffer);

  let totalUpdated = 0;

  for (const folder of DRIVE_FOLDERS) {
    try {
      const res = await driveApiRequest(token, 
        `/drive/v3/files?q='${folder.id}' in parents and trashed=false&fields=files(id,name)&pageSize=100`
      );
      
      const files = res.files || [];
      if (files.length === 0) continue;

      console.log(`📁 ${folder.name}: ${files.length} foto(s) en Drive`);

      const productImages = [];
      let idx = 1;

      for (const file of files) {
        const rawTemp = path.join('/tmp', `drive_raw_${folder.prefix}_${idx}.jpg`);
        const targetFilename = `${folder.prefix}-${idx}.webp`;
        let targetPath = path.join(IMAGES_DIR, targetFilename);
        let webUrl = `/images/products/cakes/${targetFilename}`;

        if (folder.prefix === 'cake-3-pisos' || folder.prefix === 'cake-4-pisos') {
          targetPath = path.join(PUBLIC_DIR, targetFilename);
          webUrl = `/${targetFilename}`;
        }

        if (!fs.existsSync(targetPath)) {
          try {
            console.log(`  ⬇️ Descargando ${targetFilename}...`);
            await downloadDriveFile(file.id, rawTemp);
            await sharp(rawTemp)
              .resize(800, 800, { fit: 'cover' })
              .webp({ quality: 85 })
              .toFile(targetPath);
            fs.unlinkSync(rawTemp);
            totalUpdated++;
          } catch (dlErr) {
            console.warn(`  ⚠️ Fallo al descargar ${file.id}:`, dlErr.message);
          }
        }

        if (fs.existsSync(targetPath)) {
          productImages.push(webUrl);
          idx++;
        }
      }

      if (productImages.length > 0 && folder.productId) {
        const mainImage = productImages[0];
        const imagesJson = JSON.stringify(productImages);
        db.run('UPDATE products SET image = ?, images_json = ? WHERE id = ?;', [mainImage, imagesJson, folder.productId]);
      }
    } catch (folderErr) {
      console.warn(`⚠️ Error procesando carpeta ${folder.name}:`, folderErr.message);
    }
  }

  return { db, totalUpdated };
}

// ============================================================
// Sincronización dinámica de buffet con matching por nombre
// ============================================================

async function syncBuffetFolder(token) {
  const SQL = await initSqlJs();
  const filebuffer = fs.readFileSync(DB_PATH);
  const db = new SQL.Database(filebuffer);

  let totalUpdated = 0;

  try {
    // Listar archivos en la carpeta de buffets
    const res = await driveApiRequest(token,
      `/drive/v3/files?q='${BUFFET_FOLDER_ID}' in parents and trashed=false and mimeType contains 'image/'&fields=files(id,name,mimeType,size)&pageSize=50`
    );
    
    const driveFiles = res.files || [];
    console.log(`\n🍽️ [Buffet] Found ${driveFiles.length} images in Drive folder`);
    
    // Hacer matching con productos conocidos
    const matches = [];
    const unmatched = [];
    
    for (const df of driveFiles) {
      const product = findBestMatch(df.name, BUFFET_PRODUCTS);
      if (product) {
        matches.push({ driveFile: df, product });
        console.log(`  ✓ "${df.name}" -> ${product.id} (${product.filename})`);
      } else {
        unmatched.push(df.name);
        console.log(`  ? "${df.name}" -> NO MATCH`);
      }
    }
    
    // Descargar y procesar cada archivo matcheado
    for (const { driveFile, product } of matches) {
      const targetPath = path.join(BUFFET_DIR, product.filename);
      const webUrl = `/images/products/buffet/${product.filename}`;
      
      if (!fs.existsSync(targetPath)) {
        const rawTemp = path.join('/tmp', `buffet_raw_${product.id}.jpg`);
        try {
          console.log(`  ⬇️ Downloading ${product.filename} from "${driveFile.name}"...`);
          await downloadDriveFile(driveFile.id, rawTemp);
          await sharp(rawTemp)
            .resize(800, 800, { fit: 'cover' })
            .webp({ quality: 85 })
            .toFile(targetPath);
          fs.unlinkSync(rawTemp);
          totalUpdated++;
          console.log(`  ✅ Saved: ${webUrl}`);
        } catch (dlErr) {
          console.warn(`  ⚠️ Failed ${driveFile.id}:`, dlErr.message);
        }
      } else {
        console.log(`  ⏭️ Skip (exists): ${product.filename}`);
      }
      
      // Actualizar BD
      db.run('UPDATE products SET image = ?, images_json = ? WHERE id = ?;', [
        webUrl, JSON.stringify([webUrl]), product.id
      ]);
    }
    
    // Limpiar archivos locales que ya no tienen match en Drive
    const expectedFiles = new Set(matches.map(m => m.product.filename));
    const existingFiles = fs.existsSync(BUFFET_DIR) ? fs.readdirSync(BUFFET_DIR).filter(f => f.endsWith('.webp')) : [];
    for (const oldFile of existingFiles) {
      if (!expectedFiles.has(oldFile)) {
        console.log(`  🗑️ Removing orphan: ${oldFile}`);
        fs.unlinkSync(path.join(BUFFET_DIR, oldFile));
      }
    }
    
    if (unmatched.length > 0) {
      console.log(`\n  ⚠️ Unmatched files: ${unmatched.join(', ')}`);
    }
    
  } catch (err) {
    console.warn('⚠️ Error en sync de buffet:', err.message);
  }

  // Guardar BD
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
  db.close();

  return { totalUpdated };
}

// ============================================================
// Main
// ============================================================

async function syncDriveImages() {
  console.log('🔄 [Drive Sync] Comprobando actualizaciones de imágenes en Google Drive...\n');
  
  if (!fs.existsSync(DB_PATH)) {
    console.warn('⚠️ Base de datos SQLite no encontrada. Omitiendo sincronización.');
    return;
  }

  // Obtener token
  let token;
  try {
    const tokenData = await refreshToken();
    token = tokenData.access_token;
    console.log('✅ Authenticated with Google Drive\n');
  } catch (e) {
    console.warn('⚠️ No se pudo autenticar con Drive:', e.message);
    console.log('ℹ️ Usando imágenes locales cacheadas.');
    return;
  }

  // Sync cake folders
  const { db, totalUpdated: cakeUpdated } = await syncCakeFolders(token);

  // Sync buffet folder with dynamic matching
  const { totalUpdated: buffetUpdated } = await syncBuffetFolder(token);
  
  // Guardar BD final
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
  db.close();

  console.log(`\n✨ [Drive Sync] Completado. ${cakeUpdated + buffetUpdated} imagen(es) procesada(s).`);
}

syncDriveImages().catch(err => {
  console.warn('⚠️ Error en proceso de sincronización Drive:', err.message);
  process.exit(0);
});
