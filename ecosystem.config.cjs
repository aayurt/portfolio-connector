module.exports = {
  apps: [
    {
      name: "admin-connector",
      script: "/var/www/admin-connector/server.js",
      env: {
        NODE_ENV: "production",
        PORT: 3003,
        NEXT_PUBLIC_API: "https://aayurtshrestha.com.np/admin",
      },
    },
  ],
}
