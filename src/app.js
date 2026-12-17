
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const uploadRoutes = require("./routes/upload.routes");
const authRoutes = require("./routes/auth.routes");
const authMiddleware = require("./middleware/auth.middleware");
const errorHandler = require("./middleware/error.middleware");

const {
    authLimiter,
    uploadLimiter
} = require("./middleware/rateLimit.middleware");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authLimiter, authRoutes);

app.use(
    "/api/upload",
    authMiddleware,
    uploadLimiter,
    uploadRoutes
);

app.use(errorHandler);

module.exports = app;
