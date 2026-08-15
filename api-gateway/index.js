require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { createProxyMiddleware } = require("http-proxy-middleware");

const app = express();
app.use(cors());

app.use(
  "/api/auth",
  createProxyMiddleware({
    target: "http://localhost:5001",
    changeOrigin: true,
    pathRewrite: { "^/api/auth": "" },
  }),
);
app.use(
  "/api/users",
  createProxyMiddleware({
    target: "http://localhost:5002",
    changeOrigin: true,
    pathRewrite: { "^/api/users": "" },
  }),
);
app.use(
  "/api/ngos",
  createProxyMiddleware({
    target: "http://localhost:5003",
    changeOrigin: true,
    pathRewrite: { "^/api/ngos": "" },
  }),
);
app.use(
  "/api/reports",
  createProxyMiddleware({
    target: "http://localhost:5004",
    changeOrigin: true,
    pathRewrite: { "^/api/reports": "" },
  }),
);
app.use(
  "/api/location",
  createProxyMiddleware({
    target: "http://localhost:5005",
    changeOrigin: true,
    pathRewrite: { "^/api/location": "" },
  }),
);
app.use(
  "/api/media",
  createProxyMiddleware({
    target: "http://localhost:5006",
    changeOrigin: true,
    pathRewrite: { "^/api/media": "" },
  }),
);
app.use(
  "/api/chat",
  createProxyMiddleware({
    target: "http://localhost:5007",
    changeOrigin: true,
    pathRewrite: { "^/api/chat": "" },
  }),
);
app.use(
  "/api/notify",
  createProxyMiddleware({
    target: "http://localhost:5008",
    changeOrigin: true,
    pathRewrite: { "^/api/notify": "" },
  }),
);

app.get("/health", (req, res) => res.json({ status: "API Gateway running" }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`API Gateway running on port ${PORT}`));
