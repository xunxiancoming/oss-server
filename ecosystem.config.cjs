module.exports = {
  apps: [
    {
      name: "oss-server",
      script: "src/index.js",
      instances: 1,
      exec_mode: "fork",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
        MINIO_ENDPOINT: "localhost",
        MINIO_PORT: 9000,
        MINIO_USE_SSL: "false",
        MINIO_ACCESS_KEY: "minioadmin",
        MINIO_SECRET_KEY: "minioadmin",
      },
      error_file: "logs/err.log",
      out_file: "logs/out.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss",
      max_restarts: 10,
      restart_delay: 4000,
    },
  ],
};
