jest.mock("../src/models/File", () => ({
    create: jest.fn(),
    find: jest.fn(),
    countDocuments: jest.fn(),
    findOne: jest.fn(),
    deleteOne: jest.fn()
}));

jest.mock("../src/config/cloudinary", () => ({
    uploader: {
        upload_stream: jest.fn(),
        destroy: jest.fn()
    }
}));

const request = require("supertest");
const app = require("../src/app");
const File = require("../src/models/File");
const cloudinary = require("../src/config/cloudinary");
const jwt = require("jsonwebtoken");
const { Writable } = require("stream");

describe("File Upload API Tests", () => {
    const userId = "675abc123456789012345678";
    let token;

    // A real 1x1 PNG binary signature
    const validPNG = Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/n4sAAAAASUVORK5CYII=",
        "base64"
    );

    const mockCloudinaryResult = {
        public_id: "test-file-123",
        secure_url: "https://res.cloudinary.com/demo/test.png",
        format: "png",
        bytes: validPNG.length,
        resource_type: "image"
    };

    beforeEach(() => {
        jest.clearAllMocks();

        token = jwt.sign(
            { userId },
            process.env.JWT_SECRET || "test-secret",
            { expiresIn: "1h" }
        );

        // Mock successful Cloudinary upload
        cloudinary.uploader.upload_stream.mockImplementation(
            (options, callback) => {
                const writable = new Writable({
                    write(chunk, encoding, done) {
                        done();
                    }
                });

                writable.on("finish", () => {
                    callback(null, mockCloudinaryResult);
                });

                return writable;
            }
        );

        cloudinary.uploader.destroy.mockResolvedValue({
            result: "ok"
        });

        File.create.mockImplementation(async (data) => ({
            _id: "675abc123456789012345679",
            ...data
        }));
    });

    // Test 1: Missing authentication
    test("Should reject upload without authentication token", async () => {
        const response = await request(app)
            .post("/api/upload")
            .attach("file", validPNG, {
                filename: "test.png",
                contentType: "image/png"
            });

        expect(response.statusCode).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe(
            "Invalid or expired authentication token"
        );

        expect(cloudinary.uploader.upload_stream)
            .not.toHaveBeenCalled();
    });

    // Test 2: Missing file
    test("Should reject upload without a file", async () => {
        const response = await request(app)
            .post("/api/upload")
            .set("Authorization", `Bearer ${token}`)
            .field("description", "test");

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe(
            "Please upload a file"
        );

        expect(File.create).not.toHaveBeenCalled();
    });

    // Test 3: Unsupported MIME type
    test("Should reject unsupported file formats", async () => {
        const response = await request(app)
            .post("/api/upload")
            .set("Authorization", `Bearer ${token}`)
            .attach("file", Buffer.from("hello world"), {
                filename: "test.txt",
                contentType: "text/plain"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe(
            "Only JPG, PNG and PDF files are allowed!"
        );

        expect(File.create).not.toHaveBeenCalled();
    });

    // Test 4: Invalid binary content
    test("Should reject files with invalid binary content", async () => {
        const response = await request(app)
            .post("/api/upload")
            .set("Authorization", `Bearer ${token}`)
            .attach("file", Buffer.from("not a real image"), {
                filename: "fake.png",
                contentType: "image/png"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe(
            "Unable to identify file type"
        );

        expect(File.create).not.toHaveBeenCalled();
    });

    // Test 5: File exceeding 5 MB
    test("Should reject files exceeding the 5 MB limit", async () => {
        const largeFile = Buffer.alloc(
            5 * 1024 * 1024 + 1,
            "a"
        );

        const response = await request(app)
            .post("/api/upload")
            .set("Authorization", `Bearer ${token}`)
            .attach("file", largeFile, {
                filename: "large.png",
                contentType: "image/png"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toMatch(/File too large/i);

        expect(File.create).not.toHaveBeenCalled();
    });

    // Test 6: Successful upload and ownership
    test("Should upload successfully and save file ownership", async () => {
        const response = await request(app)
            .post("/api/upload")
            .set("Authorization", `Bearer ${token}`)
            .attach("file", validPNG, {
                filename: "test.png",
                contentType: "image/png"
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);

        expect(response.body.message).toBe(
            "File uploaded and saved successfully"
        );

        expect(cloudinary.uploader.upload_stream)
            .toHaveBeenCalled();

        expect(File.create).toHaveBeenCalledWith(
            expect.objectContaining({
                originalName: "test.png",
                publicId: mockCloudinaryResult.public_id,
                url: mockCloudinaryResult.secure_url,
                format: "png",
                owner: userId
            })
        );

        expect(response.body.file.owner).toBe(userId);
    });

    // Test 7: MongoDB failure and Cloudinary rollback
    test("Should delete Cloudinary file if database save fails", async () => {
        File.create.mockRejectedValue(
            new Error("Database unavailable")
        );

        const response = await request(app)
            .post("/api/upload")
            .set("Authorization", `Bearer ${token}`)
            .attach("file", validPNG, {
                filename: "test.png",
                contentType: "image/png"
            });

        expect(response.statusCode).toBe(500);

        expect(response.body.message).toBe(
            "File upload or database save failed"
        );

        expect(cloudinary.uploader.destroy).toHaveBeenCalledWith(
            mockCloudinaryResult.public_id,
            {
                resource_type: "image",
                type: "upload"
            }
        );
    });
});

// ======================================
// GET: List uploaded files
// ======================================

describe("GET /api/upload", () => {
    beforeEach(() => {
    jest.clearAllMocks();
});
    const token = jwt.sign(
        { userId: "507f1f77bcf86cd799439011" },
        process.env.JWT_SECRET || "test-secret"
    );

    test("Should reject requests without authentication", async () => {
        const response = await request(app)
            .get("/api/upload");

        expect(response.statusCode).toBe(401);
    });

    test("Should reject invalid file format", async () => {
        const response = await request(app)
            .get("/api/upload?format=exe")
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe("Invalid file format");
    });

    test("Should reject invalid sorting option", async () => {
        const response = await request(app)
            .get("/api/upload?sort=random")
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe("Invalid sorting option");
    });

    test("Should reject search query longer than 100 characters", async () => {
        const response = await request(app)
            .get(`/api/upload?search=${"a".repeat(101)}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe("Search query is too long");
    });

    // ADD THIS TEST HERE
    test("Should return uploaded files with pagination", async () => {
        const mockFiles = [
            {
                _id: "507f1f77bcf86cd799439012",
                originalName: "pic.png",
                format: "png",
                size: 1024
            }
        ];

        const mockQuery = {
            sort: jest.fn().mockReturnThis(),
            skip: jest.fn().mockReturnThis(),
            limit: jest.fn().mockResolvedValue(mockFiles)
        };

        File.find.mockReturnValue(mockQuery);
        File.countDocuments.mockResolvedValue(1);

        const response = await request(app)
            .get("/api/upload?page=1&limit=5")
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.files).toHaveLength(1);
        expect(response.body.totalFiles).toBe(1);

        expect(File.find).toHaveBeenCalledWith({
            owner: "507f1f77bcf86cd799439011"
        });

        expect(mockQuery.skip).toHaveBeenCalledWith(0);
        expect(mockQuery.limit).toHaveBeenCalledWith(5);
    });
    test("Should return a single file by ID", async () => {
    const mockFile = {
        _id: "507f1f77bcf86cd799439012",
        originalName: "pic.png",
        format: "png",
        owner: "507f1f77bcf86cd799439011"
    };

    File.findOne.mockResolvedValue(mockFile);

    const response = await request(app)
        .get("/api/upload/507f1f77bcf86cd799439012")
        .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.file.originalName).toBe("pic.png");

    expect(File.findOne).toHaveBeenCalledWith({
        _id: "507f1f77bcf86cd799439012",
        owner: "507f1f77bcf86cd799439011"
    });
});

test("Should not allow users to access another user's file", async () => {
    File.findOne.mockResolvedValue(null);

    const response = await request(app)
        .get("/api/upload/507f1f77bcf86cd799439012")
        .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(404);
    expect(response.body.message).toBe("File not found");
});

test("Should reject invalid file ID", async () => {
    const response = await request(app)
        .get("/api/upload/invalid-id")
        .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe("Invalid file ID");

    expect(File.findOne).not.toHaveBeenCalled();
});
describe("GET /api/upload/download/:id", () => {
    const fileId = "507f1f77bcf86cd799439012";

    const mockFile = {
        _id: fileId,
        originalName: "test.png",
        publicId: "file-upload-service/test",
        url: "https://res.cloudinary.com/demo/image/upload/test.png",
        resourceType: "image",
        owner: "507f1f77bcf86cd799439011"
    };

    const token = jwt.sign(
        { userId: "507f1f77bcf86cd799439011" },
        process.env.JWT_SECRET || "test-secret"
    );

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("Should redirect to Cloudinary URL", async () => {
        File.findOne.mockResolvedValue(mockFile);

        const response = await request(app)
            .get(`/api/upload/download/${fileId}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(302);
        expect(response.headers.location).toBe(mockFile.url);

        expect(File.findOne).toHaveBeenCalledWith({
            _id: fileId,
            owner: "507f1f77bcf86cd799439011"
        });
    });

    test("Should reject download without authentication", async () => {
        const response = await request(app)
            .get(`/api/upload/download/${fileId}`);

        expect(response.status).toBe(401);
    });

    test("Should prevent downloading another user's file", async () => {
        File.findOne.mockResolvedValue(null);

        const response = await request(app)
            .get(`/api/upload/download/${fileId}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(404);
        expect(response.body.message).toBe("File not found");
    });

    test("Should reject invalid file ID", async () => {
        const response = await request(app)
            .get("/api/upload/download/invalid-id")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(400);
        expect(response.body.message).toBe("Invalid file ID");
        expect(File.findOne).not.toHaveBeenCalled();
    });
});
});
describe("DELETE /api/upload/:id", () => {
    const fileId = "507f1f77bcf86cd799439012";

    const mockFile = {
        _id: fileId,
        originalName: "test.png",
        publicId: "file-upload-service/test",
        resourceType: "image",
        owner: "507f1f77bcf86cd799439011"
    };

    const token = jwt.sign(
        { userId: "507f1f77bcf86cd799439011" },
        process.env.JWT_SECRET || "test-secret"
    );

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("Should delete file from Cloudinary and MongoDB", async () => {
        File.findOne.mockResolvedValue(mockFile);

        cloudinary.uploader.destroy.mockResolvedValue({
            result: "ok"
        });

        File.deleteOne.mockResolvedValue({
            deletedCount: 1
        });

        const response = await request(app)
            .delete(`/api/upload/${fileId}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.message).toBe("File deleted successfully");

        expect(cloudinary.uploader.destroy).toHaveBeenCalledWith(
            mockFile.publicId,
            {
                resource_type: mockFile.resourceType,
                type: "upload"
            }
        );

        expect(File.deleteOne).toHaveBeenCalledWith({
            _id: fileId,
            owner: "507f1f77bcf86cd799439011"
        });
    });

    test("Should reject deletion without authentication", async () => {
        const response = await request(app)
            .delete(`/api/upload/${fileId}`);

        expect(response.status).toBe(401);
    });

    test("Should prevent deleting another user's file", async () => {
        File.findOne.mockResolvedValue(null);

        const response = await request(app)
            .delete(`/api/upload/${fileId}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(404);

        expect(cloudinary.uploader.destroy).not.toHaveBeenCalled();
        expect(File.deleteOne).not.toHaveBeenCalled();
    });

    test("Should not delete MongoDB metadata if Cloudinary deletion fails", async () => {
        File.findOne.mockResolvedValue(mockFile);

        cloudinary.uploader.destroy.mockResolvedValue({
            result: "not found"
        });

        const response = await request(app)
            .delete(`/api/upload/${fileId}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(502);

        expect(response.body.message).toBe(
            "Could not delete file from Cloudinary"
        );

        expect(File.deleteOne).not.toHaveBeenCalled();
    });

    test("Should reject invalid file ID", async () => {
        const response = await request(app)
            .delete("/api/upload/invalid-id")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(400);
        expect(response.body.message).toBe("Invalid file ID");

        expect(File.findOne).not.toHaveBeenCalled();
    });
});