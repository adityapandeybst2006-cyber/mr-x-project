require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { createProxyMiddleware } = require("http-proxy-middleware");

const app = express();
app.use(cors());

app.use(
  "/api/auth",
  createProxyMiddleware({
    target: process.env.AUTH_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: { "^/api/auth": "" },
  }),
);
app.use(
  "/api/users",
  createProxyMiddleware({
    target: process.env.USER_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: { "^/api/users": "" },
  }),
);
app.use(
  "/api/ngos",
  createProxyMiddleware({
    target: process.env.NGO_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: { "^/api/ngos": "" },
  }),
);
app.use(
  "/api/reports",
  createProxyMiddleware({
    target: process.env.REPORT_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: { "^/api/reports": "" },
  }),
);
app.use(
  "/api/location",
  createProxyMiddleware({
    target: process.env.LOCATION_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: { "^/api/location": "" },
  }),
);
app.use(
  "/api/media",
  createProxyMiddleware({
    target: process.env.MEDIA_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: { "^/api/media": "" },
  }),
);
app.use(
  "/api/chat",
  createProxyMiddleware({
    target: process.env.CHAT_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: { "^/api/chat": "" },
  }),
);
app.use(
  "/api/notify",
  createProxyMiddleware({
    target: process.env.NOTIFICATION_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: { "^/api/notify": "" },
  }),
);

app.get("/health", (req, res) => res.json({ status: "API Gateway running" }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`API Gateway running on port ${PORT}`));
