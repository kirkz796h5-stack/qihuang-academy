// PM2 配置 — 裸机 VPS 部署用
// 用法（在项目目录下）:
//   pm2 start deploy/ecosystem.config.js
//   pm2 save && pm2 startup   # 开机自启
//
// 注意：cwd 请改成服务器上的实际项目路径
module.exports = {
  apps: [
    {
      name: "tcm-site",
      script: "npm",
      args: "start",
      cwd: "/var/www/tcm-site",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
        // 数据库文件路径；不设则默认项目根目录下的 dev.db
        // SQLITE_PATH: "/var/www/tcm-site/data/dev.db",
      },
      // 崩溃自动重启
      autorestart: true,
      max_memory_restart: "500M",
      // 日志
      out_file: "./logs/out.log",
      error_file: "./logs/error.log",
      merge_logs: true,
      time: true,
    },
  ],
};
