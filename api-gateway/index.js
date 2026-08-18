require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { createProxyMiddleware } = require("http-proxy-middleware");

const app = express();
app.use(cors());

// Debug: log every incoming request
app.use((req, res, next) => {
  console.log(`Incoming: ${req.method} ${req.originalUrl}`);
  next();
});

function makeProxy(target, mountPath, label) {
  if (!target) {
    throw new Error(`${label}_SERVICE_URL is not configured`);
  }

  const normalizedTarget = target.replace(/\/$/, "");

  return createProxyMiddleware({
    target: normalizedTarget,
    changeOrigin: true,
    // http-proxy-middleware v2 preserves Express's mount path when forwarding.
    // Strip it once so /api/auth/health becomes /health at auth-service.
    pathRewrite: (path) => {
      const downstreamPath = path.startsWith(mountPath)
        ? path.slice(mountPath.length) || "/"
        : path || "/";
      console.log(`[${label}] Rewriting: ${path} -> ${downstreamPath}`);
      return downstreamPath;
    },
    onProxyReq: (proxyReq, req) => {
      console.log(
        `[${label}] Forwarding: ${req.method} ${req.originalUrl} -> ${normalizedTarget}${proxyReq.path}`,
      );
    },
    onError: (err, req, res) => {
      console.error(`[${label}] Proxy error:`, err.message);
      if (!res.headersSent) {
        res
          .status(502)
          .json({ error: `${label} proxy failed`, details: err.message });
      }
    },
  });
}

app.use("/api/auth", makeProxy(process.env.AUTH_SERVICE_URL, "/api/auth", "AUTH"));
app.use("/api/users", makeProxy(process.env.USER_SERVICE_URL, "/api/users", "USER"));
app.use("/api/ngos", makeProxy(process.env.NGO_SERVICE_URL, "/api/ngos", "NGO"));
app.use("/api/reports", makeProxy(process.env.REPORT_SERVICE_URL, "/api/reports", "REPORT"));
app.use(
  "/api/location",
  makeProxy(process.env.LOCATION_SERVICE_URL, "/api/location", "LOCATION"),
);
app.use("/api/media", makeProxy(process.env.MEDIA_SERVICE_URL, "/api/media", "MEDIA"));
app.use("/api/chat", makeProxy(process.env.CHAT_SERVICE_URL, "/api/chat", "CHAT"));
app.use(
  "/api/notify",
  makeProxy(process.env.NOTIFICATION_SERVICE_URL, "/api/notify", "NOTIFY"),
);

app.get("/health", (req, res) => res.json({ status: "API Gateway running" }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`API Gateway running on port ${PORT}`));
