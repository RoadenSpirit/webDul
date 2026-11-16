module.exports = {
  apps: [{
    name: 'webdul-astro',
    script: 'node_modules/.bin/astro',
    args: 'dev --port 4321',
    cwd: '/home/carmay-dev/proyectos/webDul',
    env: {
      NODE_ENV: 'development',
      PORT: 4321
    },
    // Restart automáticamente en caso de crash
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    // Timeouts
    listen_timeout: 10000,
    kill_timeout: 5000,
  }]
};
