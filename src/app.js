
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const uploadRoutes = require("./routes/upload.routes");
const authRoutes = require("./routes/auth.routes");
const authMiddleware = require("./middleware/auth.middleware");
const errorHandler = require("./middleware/error.middleware");

const app = express();

// Trust only the configured reverse-proxy hop count (Render uses 1 hop in
// front of Express). Avoid setting `true`, which would allow X-Forwarded-For
// spoofing from untrusted clients.
function resolveTrustProxy() {
    const raw = process.env.TRUST_PROXY;
    if (raw !== undefined && raw.trim() !== "") {
        const normalized = raw.trim().toLowerCase();
        if (normalized === "false" || normalized === "0") return false;
        const hops = Number.parseInt(normalized, 10);
        if (Number.isFinite(hops) && hops > 0) return hops;
    }
    return process.env.NODE_ENV === "production" ? 1 : false;
}

app.set("trust proxy", resolveTrustProxy());

app.use(
    cors({
        exposedHeaders: ["Retry-After", "RateLimit", "RateLimit-Policy"]
    })
);
app.use(express.json());

// Operation-specific rate limiters are applied inside authRoutes and
// uploadRoutes so login, registration, uploads, reads, downloads, and deletes
// each maintain independent quotas (and file routes run after authMiddleware).
app.use("/api/auth", authRoutes);

app.use(
    "/api/upload",
    authMiddleware,
    uploadRoutes
);

app.use(errorHandler);

module.exports = app;
