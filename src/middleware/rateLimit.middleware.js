
const { rateLimit } = require("express-rate-limit");

// Protect registration and login endpoints
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 5,
    message: {
        success: false,
        message: "Too many authentication attempts. Please try again after 15 minutes."
    },
    standardHeaders: "draft-8",
    legacyHeaders: false
});


// Protect file upload endpoints
const uploadLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: process.env.NODE_ENV === "test" ? 1000 : 10,
    message: {
        success: false,
        message: "Too many upload requests. Please try again later."
    },
    standardHeaders: "draft-8",
    legacyHeaders: false
});
module.exports = {
    authLimiter,
    uploadLimiter
};
