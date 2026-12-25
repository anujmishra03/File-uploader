const request = require("supertest");
const jwt = require("jsonwebtoken");

jest.mock("../src/models/User", () => ({
    findOne: jest.fn(),
    create: jest.fn()
}));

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

const {
    DEFAULT_LIMITS,
    parsePositiveInt,
    userOrIpKeyGenerator,
    getClientIpKey
} = require("../src/middleware/rateLimit.middleware");

function loadAppWithEnv(envOverrides = {}) {
    const saved = {};
    const keys = Object.keys(envOverrides);

    for (const key of keys) {
        saved[key] = process.env[key];
        if (envOverrides[key] === undefined) {
            delete process.env[key];
        } else {
            process.env[key] = String(envOverrides[key]);
        }
    }

    let app;
    jest.isolateModules(() => {
        app = require("../src/app");
    });

    const restore = () => {
        for (const key of keys) {
            if (saved[key] === undefined) {
                delete process.env[key];
            } else {
                process.env[key] = saved[key];
            }
        }
    };

    return { app, restore };
}

function makeToken(userId) {
    return jwt.sign(
        { userId },
        process.env.JWT_SECRET || "test-secret",
        { expiresIn: "1h" }
    );
}

describe("Rate Limiting Architecture", () => {
    const validFileId = "507f1f77bcf86cd799439012";
    const userA = "507f1f77bcf86cd799439011";
    const userB = "507f1f77bcf86cd799439099";

    afterEach(() => {
        jest.clearAllMocks();
    });

    test("parsePositiveInt prevents disabling limits via invalid, zero, or negative values", () => {
        expect(parsePositiveInt("25", 10)).toBe(25);
        expect(parsePositiveInt("0", 10)).toBe(10);
        expect(parsePositiveInt("-5", 10)).toBe(10);
        expect(parsePositiveInt("abc", 10)).toBe(10);
        expect(parsePositiveInt(undefined, 10)).toBe(10);
    });

    test("userOrIpKeyGenerator uses user ID when authenticated and falls back to IP otherwise", () => {
        expect(userOrIpKeyGenerator({ user: { userId: userA }, ip: "203.0.113.10" }))
            .toBe(`user:${userA}`);

        expect(userOrIpKeyGenerator({ ip: "203.0.113.10" }))
            .toBe("ip:203.0.113.10");

        expect(getClientIpKey({ ip: "::ffff:203.0.113.10" }))
            .toBe("ip:203.0.113.10");

        expect(getClientIpKey({ ip: "2001:db8::1" }))
            .toBe("ip:2001:db8::/56");

        expect(getClientIpKey({}))
            .toBe("ip:unknown");
    });

    test("trust proxy defaults safely by environment and respects numeric TRUST_PROXY", () => {
        const prod = loadAppWithEnv({ NODE_ENV: "production", TRUST_PROXY: undefined });
        expect(prod.app.get("trust proxy")).toBe(1);
        prod.restore();

        const dev = loadAppWithEnv({ NODE_ENV: "development", TRUST_PROXY: undefined });
        expect(dev.app.get("trust proxy")).toBe(false);
        dev.restore();

        const custom = loadAppWithEnv({ NODE_ENV: "production", TRUST_PROXY: "2" });
        expect(custom.app.get("trust proxy")).toBe(2);
        custom.restore();

        const disabled = loadAppWithEnv({ NODE_ENV: "production", TRUST_PROXY: "false" });
        expect(disabled.app.get("trust proxy")).toBe(false);
        disabled.restore();
    });

    test("exposes Retry-After and RateLimit headers via CORS", async () => {
        const { app, restore } = loadAppWithEnv({
            RATE_LIMIT_LOGIN_MAX: 1,
            RATE_LIMIT_LOGIN_WINDOW_MS: 60000
        });
        try {
            const preflight = await request(app)
                .options("/api/auth/login")
                .set("Origin", "http://localhost:5173")
                .set("Access-Control-Request-Method", "POST");

            const exposed = (preflight.headers["access-control-expose-headers"] || "").toLowerCase();
            expect(exposed).toContain("retry-after");
            expect(exposed).toContain("ratelimit");
        } finally {
            restore();
        }
    });

    test("separates register and login rate-limit buckets with structured 429 and Retry-After", async () => {
        const { app, restore } = loadAppWithEnv({
            RATE_LIMIT_REGISTER_MAX: 2,
            RATE_LIMIT_REGISTER_WINDOW_MS: 60000,
            RATE_LIMIT_LOGIN_MAX: 2,
            RATE_LIMIT_LOGIN_WINDOW_MS: 60000
        });

        try {
            // Exhaust registration limit (missing body -> 400 still counts against limiter)
            await request(app).post("/api/auth/register").send({});
            await request(app).post("/api/auth/register").send({});
            const blockedRegister = await request(app).post("/api/auth/register").send({});

            expect(blockedRegister.status).toBe(429);
            expect(blockedRegister.body.success).toBe(false);
            expect(blockedRegister.body.message).toMatch(/registration/i);
            expect(typeof blockedRegister.body.retryAfter).toBe("number");
            expect(blockedRegister.body.retryAfter).toBeGreaterThan(0);
            expect(blockedRegister.headers["retry-after"]).toBe(
                String(blockedRegister.body.retryAfter)
            );

            // Login MUST still work (independent bucket)
            const firstLogin = await request(app).post("/api/auth/login").send({});
            expect(firstLogin.status).toBe(400);

            await request(app).post("/api/auth/login").send({});
            const blockedLogin = await request(app).post("/api/auth/login").send({});

            expect(blockedLogin.status).toBe(429);
            expect(blockedLogin.body.success).toBe(false);
            expect(blockedLogin.body.message).toMatch(/login/i);
            expect(blockedLogin.headers["retry-after"]).toBe(
                String(blockedLogin.body.retryAfter)
            );
        } finally {
            restore();
        }
    });

    test("separates upload, list, details, download, and delete rate-limit buckets", async () => {
        const { app, restore } = loadAppWithEnv({
            RATE_LIMIT_UPLOAD_MAX: 1,
            RATE_LIMIT_LIST_MAX: 1,
            RATE_LIMIT_DETAILS_MAX: 1,
            RATE_LIMIT_DOWNLOAD_MAX: 1,
            RATE_LIMIT_DELETE_MAX: 1
        });
        const token = makeToken(userA);

        try {
            // 1. Exhaust upload bucket (missing file -> 400 counts)
            const u1 = await request(app)
                .post("/api/upload")
                .set("Authorization", `Bearer ${token}`);
            expect(u1.status).toBe(400);

            const u2 = await request(app)
                .post("/api/upload")
                .set("Authorization", `Bearer ${token}`);
            expect(u2.status).toBe(429);
            expect(u2.body).toEqual(
                expect.objectContaining({
                    success: false,
                    message: expect.stringMatching(/upload/i),
                    retryAfter: expect.any(Number)
                })
            );
            expect(u2.headers["retry-after"]).toBeDefined();

            // 2. List bucket is independent
            const l1 = await request(app)
                .get("/api/upload?format=exe")
                .set("Authorization", `Bearer ${token}`);
            expect(l1.status).toBe(400);

            const l2 = await request(app)
                .get("/api/upload?format=exe")
                .set("Authorization", `Bearer ${token}`);
            expect(l2.status).toBe(429);
            expect(l2.body.message).toMatch(/listing/i);

            // 3. Details bucket is independent
            const d1 = await request(app)
                .get("/api/upload/invalid-id")
                .set("Authorization", `Bearer ${token}`);
            expect(d1.status).toBe(400);

            const d2 = await request(app)
                .get("/api/upload/invalid-id")
                .set("Authorization", `Bearer ${token}`);
            expect(d2.status).toBe(429);
            expect(d2.body.message).toMatch(/details/i);

            // 4. Download bucket is independent
            const dl1 = await request(app)
                .get("/api/upload/download/invalid-id")
                .set("Authorization", `Bearer ${token}`);
            expect(dl1.status).toBe(400);

            const dl2 = await request(app)
                .get("/api/upload/download/invalid-id")
                .set("Authorization", `Bearer ${token}`);
            expect(dl2.status).toBe(429);
            expect(dl2.body.message).toMatch(/download/i);

            // 5. Delete bucket is independent
            const del1 = await request(app)
                .delete(`/api/upload/invalid-id`)
                .set("Authorization", `Bearer ${token}`);
            expect(del1.status).toBe(400);

            const del2 = await request(app)
                .delete(`/api/upload/${validFileId}`)
                .set("Authorization", `Bearer ${token}`);
            expect(del2.status).toBe(429);
            expect(del2.body.message).toMatch(/deletion/i);
        } finally {
            restore();
        }
    });

    test("isolates authenticated file-operation rate-limit buckets per user ID", async () => {
        const { app, restore } = loadAppWithEnv({
            RATE_LIMIT_LIST_MAX: 1,
            RATE_LIMIT_UPLOAD_MAX: 1
        });
        const tokenA = makeToken(userA);
        const tokenB = makeToken(userB);

        try {
            // User A exhausts their listing & upload quota from the same IP
            await request(app)
                .get("/api/upload?format=exe")
                .set("Authorization", `Bearer ${tokenA}`);
            const blockedA = await request(app)
                .get("/api/upload?format=exe")
                .set("Authorization", `Bearer ${tokenA}`);
            expect(blockedA.status).toBe(429);

            // User B from the exact same IP MUST NOT be blocked by User A
            const allowedB = await request(app)
                .get("/api/upload?format=exe")
                .set("Authorization", `Bearer ${tokenB}`);
            expect(allowedB.status).toBe(400);

            // Same isolation check for uploads
            await request(app)
                .post("/api/upload")
                .set("Authorization", `Bearer ${tokenA}`);
            const uploadBlockedA = await request(app)
                .post("/api/upload")
                .set("Authorization", `Bearer ${tokenA}`);
            expect(uploadBlockedA.status).toBe(429);

            const uploadAllowedB = await request(app)
                .post("/api/upload")
                .set("Authorization", `Bearer ${tokenB}`);
            expect(uploadAllowedB.status).toBe(400);
        } finally {
            restore();
        }
    });

    test("allows 100 uploads within 24 hours, rejects 101st with 429, isolates users, and resets after 24 hours", async () => {
        expect(DEFAULT_LIMITS.upload.limit).toBe(100);
        expect(DEFAULT_LIMITS.upload.windowMs).toBe(86400000);

        const baseNow = Date.now();
        const dateNowSpy = jest.spyOn(Date, "now").mockReturnValue(baseNow);

        const { app, restore } = loadAppWithEnv({
            RATE_LIMIT_UPLOAD_MAX: undefined,
            RATE_LIMIT_UPLOAD_WINDOW_MS: undefined
        });
        const tokenA = makeToken(userA);
        const tokenB = makeToken(userB);

        try {
            // 1. First 100 upload requests for User A are allowed (400 missing file, NOT 429)
            for (let i = 0; i < 100; i += 1) {
                const res = await request(app)
                    .post("/api/upload")
                    .set("Authorization", `Bearer ${tokenA}`);
                expect(res.status).toBe(400);
            }

            // 2. 101st upload request for User A is rejected with HTTP 429
            const blockedA = await request(app)
                .post("/api/upload")
                .set("Authorization", `Bearer ${tokenA}`);
            expect(blockedA.status).toBe(429);
            expect(blockedA.body.success).toBe(false);
            expect(blockedA.body.message).toMatch(/100 uploads per 24 hours/i);
            expect(blockedA.body.retryAfter).toBeGreaterThan(0);
            expect(blockedA.body.retryAfter).toBeLessThanOrEqual(86400);
            expect(blockedA.headers["retry-after"]).toBe(
                String(blockedA.body.retryAfter)
            );

            // 3. Different authenticated user (User B) from the same IP has an independent bucket
            const allowedB = await request(app)
                .post("/api/upload")
                .set("Authorization", `Bearer ${tokenB}`);
            expect(allowedB.status).toBe(400);

            // 4. Advance clock past the 24-hour window with a fresh token -> User A's quota resets
            dateNowSpy.mockReturnValue(baseNow + 86400000 + 1000);
            const tokenAAfterReset = jwt.sign(
                { userId: userA },
                process.env.JWT_SECRET || "test-secret",
                { expiresIn: "1h" }
            );
            const resetA = await request(app)
                .post("/api/upload")
                .set("Authorization", `Bearer ${tokenAAfterReset}`);
            expect(resetA.status).toBe(400);
        } finally {
            dateNowSpy.mockRestore();
            restore();
        }
    });
});
