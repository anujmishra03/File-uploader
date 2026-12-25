const { rateLimit, ipKeyGenerator } = require("express-rate-limit");

const DEFAULT_LIMITS = Object.freeze({
    login: {
        windowMs: 15 * 60 * 1000, // 15 minutes
        limit: 10,
        message: "Too many login attempts. Please try again later."
    },
    register: {
        windowMs: 60 * 60 * 1000, // 1 hour
        limit: 5,
        message: "Too many registration attempts. Please try again later."
    },
    upload: {
        windowMs: 24 * 60 * 60 * 1000, // 24 hours (86,400,000 ms)
        limit: 100,
        message: "Daily upload limit reached (100 uploads per 24 hours). Please try again later."
    },
    listFiles: {
        windowMs: 15 * 60 * 1000, // 15 minutes
        limit: 100,
        message: "Too many file listing requests. Please try again later."
    },
    fileDetails: {
        windowMs: 15 * 60 * 1000, // 15 minutes
        limit: 100,
        message: "Too many file details requests. Please try again later."
    },
    download: {
        windowMs: 15 * 60 * 1000, // 15 minutes
        limit: 60,
        message: "Too many file download requests. Please try again later."
    },
    deleteFile: {
        windowMs: 15 * 60 * 1000, // 15 minutes
        limit: 20,
        message: "Too many file deletion requests. Please try again later."
    }
});

/**
 * Safely parse a positive integer from environment variables so invalid,
 * zero, or negative values can never accidentally disable rate limiting.
 */
function parsePositiveInt(value, fallback) {
    const parsed = Number.parseInt(value, 10);
    if (!Number.isFinite(parsed) || parsed <= 0) {
        return fallback;
    }
    return parsed;
}

/**
 * Normalize client IP addresses using express-rate-limit's IPv6-safe helper.
 */
function getClientIpKey(req) {
    const rawIp = req.ip || req.socket?.remoteAddress;
    if (!rawIp) return "ip:unknown";
    return `ip:${ipKeyGenerator(rawIp)}`;
}

/**
 * Key authenticated file operations by user ID so one user's activity never
 * blocks another user behind a shared NAT/proxy. Fall back to client IP when
 * req.user is unavailable.
 */
function userOrIpKeyGenerator(req) {
    if (req.user?.userId) {
        return `user:${String(req.user.userId)}`;
    }
    return getClientIpKey(req);
}

/**
 * Build a standardized HTTP 429 response with both the Retry-After header and
 * a structured JSON body containing retryAfter (seconds).
 */
function createRateLimitHandler(message) {
    return (req, res, _next, options) => {
        const resetTime = req.rateLimit?.resetTime;
        const fallbackSeconds = Math.max(1, Math.ceil(options.windowMs / 1000));
        const retryAfter = resetTime instanceof Date
            ? Math.max(1, Math.ceil((resetTime.getTime() - Date.now()) / 1000))
            : fallbackSeconds;

        res.set("Retry-After", String(retryAfter));
        return res.status(options.statusCode).json({
            success: false,
            message,
            retryAfter
        });
    };
}

/**
 * Factory for creating an isolated per-operation express-rate-limit middleware.
 */
function createRateLimiter({
    name,
    windowMs,
    limit,
    message,
    keyGenerator = getClientIpKey
}) {
    return rateLimit({
        windowMs,
        limit,
        keyGenerator: (req) => `${name}:${keyGenerator(req)}`,
        handler: createRateLimitHandler(message),
        standardHeaders: "draft-8",
        legacyHeaders: false
    });
}

// Authentication limiters (IP-based, separated by operation)
const loginLimiter = createRateLimiter({
    name: "login",
    windowMs: parsePositiveInt(
        process.env.RATE_LIMIT_LOGIN_WINDOW_MS,
        DEFAULT_LIMITS.login.windowMs
    ),
    limit: parsePositiveInt(
        process.env.RATE_LIMIT_LOGIN_MAX,
        DEFAULT_LIMITS.login.limit
    ),
    message: DEFAULT_LIMITS.login.message,
    keyGenerator: getClientIpKey
});

const registerLimiter = createRateLimiter({
    name: "register",
    windowMs: parsePositiveInt(
        process.env.RATE_LIMIT_REGISTER_WINDOW_MS,
        DEFAULT_LIMITS.register.windowMs
    ),
    limit: parsePositiveInt(
        process.env.RATE_LIMIT_REGISTER_MAX,
        DEFAULT_LIMITS.register.limit
    ),
    message: DEFAULT_LIMITS.register.message,
    keyGenerator: getClientIpKey
});

// File operation limiters (per authenticated user ID, IP fallback)
const uploadFileLimiter = createRateLimiter({
    name: "upload",
    windowMs: parsePositiveInt(
        process.env.RATE_LIMIT_UPLOAD_WINDOW_MS,
        DEFAULT_LIMITS.upload.windowMs
    ),
    limit: parsePositiveInt(
        process.env.RATE_LIMIT_UPLOAD_MAX,
        DEFAULT_LIMITS.upload.limit
    ),
    message: DEFAULT_LIMITS.upload.message,
    keyGenerator: userOrIpKeyGenerator
});

const listFilesLimiter = createRateLimiter({
    name: "list",
    windowMs: parsePositiveInt(
        process.env.RATE_LIMIT_LIST_WINDOW_MS,
        DEFAULT_LIMITS.listFiles.windowMs
    ),
    limit: parsePositiveInt(
        process.env.RATE_LIMIT_LIST_MAX,
        DEFAULT_LIMITS.listFiles.limit
    ),
    message: DEFAULT_LIMITS.listFiles.message,
    keyGenerator: userOrIpKeyGenerator
});

const fileDetailsLimiter = createRateLimiter({
    name: "details",
    windowMs: parsePositiveInt(
        process.env.RATE_LIMIT_DETAILS_WINDOW_MS,
        DEFAULT_LIMITS.fileDetails.windowMs
    ),
    limit: parsePositiveInt(
        process.env.RATE_LIMIT_DETAILS_MAX,
        DEFAULT_LIMITS.fileDetails.limit
    ),
    message: DEFAULT_LIMITS.fileDetails.message,
    keyGenerator: userOrIpKeyGenerator
});

const downloadFileLimiter = createRateLimiter({
    name: "download",
    windowMs: parsePositiveInt(
        process.env.RATE_LIMIT_DOWNLOAD_WINDOW_MS,
        DEFAULT_LIMITS.download.windowMs
    ),
    limit: parsePositiveInt(
        process.env.RATE_LIMIT_DOWNLOAD_MAX,
        DEFAULT_LIMITS.download.limit
    ),
    message: DEFAULT_LIMITS.download.message,
    keyGenerator: userOrIpKeyGenerator
});

const deleteFileLimiter = createRateLimiter({
    name: "delete",
    windowMs: parsePositiveInt(
        process.env.RATE_LIMIT_DELETE_WINDOW_MS,
        DEFAULT_LIMITS.deleteFile.windowMs
    ),
    limit: parsePositiveInt(
        process.env.RATE_LIMIT_DELETE_MAX,
        DEFAULT_LIMITS.deleteFile.limit
    ),
    message: DEFAULT_LIMITS.deleteFile.message,
    keyGenerator: userOrIpKeyGenerator
});

module.exports = {
    DEFAULT_LIMITS,
    parsePositiveInt,
    getClientIpKey,
    userOrIpKeyGenerator,
    createRateLimiter,
    loginLimiter,
    registerLimiter,
    uploadFileLimiter,
    listFilesLimiter,
    fileDetailsLimiter,
    downloadFileLimiter,
    deleteFileLimiter
};
