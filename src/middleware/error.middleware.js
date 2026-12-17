const multer = require("multer");

// const multer = require("multer");

const errorHandler = (err, req, res, next) => {
    if (process.env.NODE_ENV !== "test") {
        console.error(err.stack);
    }

    // If response has already started, pass error to Express
    if (res.headersSent) {
        return next(err);
    }

    // Keep the rest of your existing error-handling code unchanged.

    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";

    // Handle Multer upload errors
    if (err instanceof multer.MulterError) {
        statusCode = 400;
        message = err.message;
    }

    res.status(statusCode).json({
        success: false,
        message
    });
};

module.exports = errorHandler;