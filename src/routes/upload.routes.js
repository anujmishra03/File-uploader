
const express = require("express");
const router = express.Router();
const validateFile = require("../middleware/validateFile");
const File = require("../models/File");
const upload = require("../middleware/upload");
const cloudinary = require("../config/cloudinary");
const { Readable } = require("stream");
const mongoose = require("mongoose");
const asyncHandler = require("../utils/asyncHandler");
const {
    uploadFileLimiter,
    listFilesLimiter,
    fileDetailsLimiter,
    downloadFileLimiter,
    deleteFileLimiter
} = require("../middleware/rateLimit.middleware");
// Escape special regex characters in user search input
const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};
// ======================================
// POST: Upload file
// ======================================

router.post(
    "/",
    uploadFileLimiter,
    upload.single("file"),
    validateFile,
    asyncHandler(async (req, res) => {
        let cloudinaryResult;

        if (!req.file) {
            const error = new Error("Please upload a file");
            error.statusCode = 400;
            throw error;
        }

        try {
            // 1. Upload file to Cloudinary
            const stream = Readable.from(req.file.buffer);

            cloudinaryResult = await new Promise((resolve, reject) => {
                const uploadStream = cloudinary.uploader.upload_stream(
                    {
                        folder: "file-upload-service",
                        resource_type: "auto"
                    },
                    (error, result) => {
                        if (error) reject(error);
                        else resolve(result);
                    }
                );

                stream.pipe(uploadStream);
            });

            // 2. Save metadata and owner in MongoDB
            const savedFile = await File.create({
                originalName: req.file.originalname,
                publicId: cloudinaryResult.public_id,
                url: cloudinaryResult.secure_url,
                format: cloudinaryResult.format,
                size: cloudinaryResult.bytes,
                resourceType: cloudinaryResult.resource_type,
                owner: req.user.userId
            });

            // 3. Send response
            return res.status(201).json({
                success: true,
                message: "File uploaded and saved successfully",
                file: savedFile
            });

        } catch (error) {
            console.error("Upload error:", error);

            // Roll back Cloudinary upload if MongoDB save fails
            if (cloudinaryResult) {
                try {
                    await cloudinary.uploader.destroy(
                        cloudinaryResult.public_id,
                        {
                            resource_type: cloudinaryResult.resource_type,
                            type: "upload"
                        }
                    );
                } catch (cleanupError) {
                    console.error(
                        "Cloudinary cleanup failed:",
                        cleanupError
                    );
                }
            }

            const uploadError = new Error(
                "File upload or database save failed"
            );

            uploadError.statusCode = 500;
            throw uploadError;
        }
    })
);


// ======================================
// GET: Fetch, Search, Filter and Sort Files
// ======================================

router.get(
    "/",
    listFilesLimiter,
    asyncHandler(async (req, res) => {

        // 1. Pagination
        const page = Math.max(
            1,
            parseInt(req.query.page, 10) || 1
        );

        const requestedLimit = parseInt(req.query.limit, 10) || 5;
        const limit = Math.min(50, Math.max(1, requestedLimit));
        const skip = (page - 1) * limit;

        // 2. Always restrict results to logged-in user
        const filter = {
            owner: req.user.userId
        };

        // 3. Search by filename
        if (req.query.search !== undefined) {
            const search = req.query.search.trim();

            if (search.length > 100) {
                const error = new Error("Search query is too long");
                error.statusCode = 400;
                throw error;
            }

            if (search) {
                filter.originalName = {
                    $regex: escapeRegex(search),
                    $options: "i"
                };
            }
        }

        // 4. Filter by file format
        if (req.query.format) {
            const format = req.query.format.toLowerCase();

            const allowedFormats = [
                "png",
                "jpg",
                "jpeg",
                "pdf"
            ];

            if (!allowedFormats.includes(format)) {
                const error = new Error("Invalid file format");
                error.statusCode = 400;
                throw error;
            }

            filter.format = format;
        }

        // 5. Sorting
        const sortOptions = {
            newest: { createdAt: -1 },
            oldest: { createdAt: 1 },
            largest: { size: -1 },
            smallest: { size: 1 }
        };

        const sort = req.query.sort || "newest";

        if (!sortOptions[sort]) {
            const error = new Error("Invalid sorting option");
            error.statusCode = 400;
            throw error;
        }

        // 6. Fetch matching files
        const files = await File.find(filter)
            .sort(sortOptions[sort])
            .skip(skip)
            .limit(limit);

        // 7. Count matching files
        const totalFiles = await File.countDocuments(filter);

        // 8. Response
        return res.status(200).json({
            success: true,
            currentPage: page,
            totalPages: Math.ceil(totalFiles / limit),
            totalFiles,
            filters: {
                search: req.query.search || null,
                format: req.query.format || null,
                sort
            },
            files
        });
    })
);


// ======================================
// TEST: Centralized error handling
// Keep before GET /:id
// ======================================

router.get("/test-error", (req, res, next) => {
    const error = new Error("This is a test error!");
    error.statusCode = 400;
    next(error);
});

// ======================================
// GET: Download file by ID
// ======================================

router.get(
    "/download/:id",
    downloadFileLimiter,
    asyncHandler(async (req, res) => {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            const error = new Error("Invalid file ID");
            error.statusCode = 400;
            throw error;
        }

        // Check both file ID and ownership
        const file = await File.findOne({
            _id: id,
            owner: req.user.userId
        });

        if (!file) {
            const error = new Error("File not found");
            error.statusCode = 404;
            throw error;
        }

        return res.redirect(file.url);
    })
);

// ======================================
// GET: Fetch single file by ID
// ======================================

router.get(
    "/:id",
    fileDetailsLimiter,
    asyncHandler(async (req, res) => {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            const error = new Error("Invalid file ID");
            error.statusCode = 400;
            throw error;
        }

        // Only return files belonging to logged-in user
        const file = await File.findOne({
            _id: id,
            owner: req.user.userId
        });

        if (!file) {
            const error = new Error("File not found");
            error.statusCode = 404;
            throw error;
        }

        return res.status(200).json({
            success: true,
            file
        });
    })
);

// ======================================
// DELETE: Delete file by ID
// ======================================

router.delete(
    "/:id",
    deleteFileLimiter,
    asyncHandler(async (req, res) => {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            const error = new Error("Invalid file ID");
            error.statusCode = 400;
            throw error;
        }

        // 1. Find file AND verify ownership
        const file = await File.findOne({
            _id: id,
            owner: req.user.userId
        });

        if (!file) {
            const error = new Error("File not found");
            error.statusCode = 404;
            throw error;
        }

        // 2. Delete actual file from Cloudinary
        const result = await cloudinary.uploader.destroy(
            file.publicId,
            {
                resource_type: file.resourceType,
                type: "upload"
            }
        );

        if (result.result !== "ok") {
            const error = new Error(
                "Could not delete file from Cloudinary"
            );

            error.statusCode = 502;
            throw error;
        }

        // 3. Delete MongoDB metadata after Cloudinary succeeds
        await File.deleteOne({
            _id: file._id,
            owner: req.user.userId
        });

        return res.status(200).json({
            success: true,
            message: "File deleted successfully"
        });
    })
);

module.exports = router;
