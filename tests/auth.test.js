
jest.mock("../src/models/user", () => ({
    findOne: jest.fn()
}));

jest.mock("bcryptjs", () => ({
    compare: jest.fn()
}));

const request = require("supertest");
const app = require("../src/app");
const User = require("../src/models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

describe("Authentication API Tests", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    // Test 1: Missing credentials
    test("Should reject login with missing credentials", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({});

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe(
            "Email and password are required"
        );
    });

    // Test 2: Invalid user
    test("Should reject login with invalid credentials", async () => {
        User.findOne.mockReturnValue({
            select: jest.fn().mockResolvedValue(null)
        });

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "invaliduser@example.com",
                password: "wrongpassword"
            });

        expect(response.statusCode).toBe(401);
        expect(response.body.success).toBe(false);
        expect(User.findOne).toHaveBeenCalled();
    });

    // Test 3: Missing authentication token
    test("Should reject protected route without token", async () => {
        const response = await request(app)
            .get("/api/upload");

        expect(response.statusCode).toBe(401);
    });

    // Test 4: Successful login and JWT generation
    test("Should login successfully and return JWT token", async () => {
        const testUser = {
            _id: "675abc123456789012345678",
            name: "Test User",
            email: "test@example.com",
            password: "hashedPassword"
        };

        User.findOne.mockReturnValue({
            select: jest.fn().mockResolvedValue(testUser)
        });

        bcrypt.compare.mockResolvedValue(true);

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "test@example.com",
                password: "password123"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe("Login successful");
        expect(response.body.token).toBeDefined();

        expect(response.body.user.email).toBe("test@example.com");
        expect(response.body.user.name).toBe("Test User");

        // Verify generated JWT
        const decoded = jwt.verify(
            response.body.token,
            process.env.JWT_SECRET
        );

        expect(decoded.userId).toBe(testUser._id);

        expect(bcrypt.compare).toHaveBeenCalledWith(
            "password123",
            "hashedPassword"
        );
    });
});
