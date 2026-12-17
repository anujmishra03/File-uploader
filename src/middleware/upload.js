
const multer = require("multer");

// Store uploaded files temporarily in RAM
const storage = multer.memoryStorage();

// Validate file MIME type
const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "application/pdf"
    ];

    if (allowedTypes.includes(file.mimetype)) {
        return cb(null, true);
    }

    const error = new Error(
        "Only JPG, PNG and PDF files are allowed!"
    );

    error.statusCode = 400;

    return cb(error);
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024, // Maximum 5 MB
        files: 1 // Allow only one file
    }
});

module.exports = upload;
