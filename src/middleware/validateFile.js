
const fileType = require("file-type");
const path = require("path");

const allowedTypes = {
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    pdf: "application/pdf"
};

const validateFile = async (req, res, next) => {
    try {
        if (!req.file) {
            const error = new Error("Please upload a file");
            error.statusCode = 400;
            throw error;
        }

        // Detect the actual file type using its binary content
        const detectedType = await fileType.fromBuffer(req.file.buffer);

        if (!detectedType) {
            const error = new Error("Unable to identify file type");
            error.statusCode = 400;
            throw error;
        }

        const extension = path
            .extname(req.file.originalname)
            .toLowerCase()
            .replace(".", "");

        // Check whether actual file type is allowed
        if (!allowedTypes[detectedType.ext]) {
            const error = new Error("File type is not allowed");
            error.statusCode = 400;
            throw error;
        }

        // Check actual MIME type against the allowed MIME type
        if (allowedTypes[detectedType.ext] !== detectedType.mime) {
            const error = new Error("Invalid file content");
            error.statusCode = 400;
            throw error;
        }

        // Check extension against detected file type
        const isMatchingExtension =
            (detectedType.ext === "jpg" && extension === "jpeg") ||
            (detectedType.ext === "jpeg" && extension === "jpg") ||
            detectedType.ext === extension;

        if (!isMatchingExtension) {
            const error = new Error(
                "File extension does not match actual file type"
            );
            error.statusCode = 400;
            throw error;
        }

        // Check client-provided MIME type against detected MIME type
        if (req.file.mimetype !== detectedType.mime) {
            const error = new Error("File MIME type mismatch");
            error.statusCode = 400;
            throw error;
        }

        next();

    } catch (error) {
        next(error);
    }
};

module.exports = validateFile;
