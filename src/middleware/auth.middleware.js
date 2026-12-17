
const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            const error = new Error("Authentication token required");
            error.statusCode = 401;
            throw error;
        }

        const token = authHeader.split(" ")[1];

        if (!token) {
            const error = new Error("Invalid authorization format");
            error.statusCode = 401;
            throw error;
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = {
            userId: decoded.userId
        };

        next();

    } catch (error) {
        error.statusCode = 401;
        error.message = "Invalid or expired authentication token";
        next(error);
    }
};

module.exports = authMiddleware;
