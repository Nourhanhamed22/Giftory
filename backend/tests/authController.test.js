const test = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const { register, login } = require("../controllers/authController");

process.env.JWT_SECRET = "test-secret-for-auth-unit-tests";

function createResponse() {
    return {
        statusCode: null,
        body: null,

        status(code) {
            this.statusCode = code;
            return this;
        },

        json(data) {
            this.body = data;
            return this;
        }
    };
}

function createRequest(body) {
    return { body };
}

// REGISTER TESTS

test("register rejects missing fields", async (t) => {
    const res = createResponse();

    await register(createRequest({ email: "test@example.com" }), res);

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.error, "Please provide full name, email, and password");
});

test("register rejects names shorter than 3 characters", async () => {
    const res = createResponse();

    await register(createRequest({
        fullName: "Al",
        email: "test@example.com",
        password: "password123"
    }), res);

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.error, "Full name must be at least 3 characters");
});

test("register rejects invalid email addresses", async () => {
    const res = createResponse();

    await register(createRequest({
        fullName: "Alex Smith",
        email: "invalid-email",
        password: "password123"
    }), res);

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.error, "Please enter a valid email address");
});

test("register rejects passwords shorter than 8 characters", async () => {
    const res = createResponse();

    await register(createRequest({
        fullName: "Alex Smith",
        email: "test@example.com",
        password: "1234567"
    }), res);

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.error, "Password must be at least 8 characters");
});

test("register rejects an already registered email", async (t) => {
    t.mock.method(User, "findOne", async () => ({ _id: "existing-user" }));

    const res = createResponse();

    await register(createRequest({
        fullName: "Alex Smith",
        email: "TEST@example.com",
        password: "password123"
    }), res);

    assert.equal(res.statusCode, 409);
    assert.equal(res.body.error, "Email is already registered");
});

test("register creates a user with normalized email and hashed password", async (t) => {
    let savedUser;

    t.mock.method(User, "findOne", async () => null);

    t.mock.method(User, "create", async (data) => {
        savedUser = data;
        return { _id: "new-user" };
    });

    const res = createResponse();

    await register(createRequest({
        fullName: "  Alex Smith  ",
        email: "  TEST@EXAMPLE.COM  ",
        password: "password123"
    }), res);

    assert.equal(res.statusCode, 201);
    assert.equal(res.body.message, "Account created successfully");
    assert.equal(savedUser.fullName, "Alex Smith");
    assert.equal(savedUser.email, "test@example.com");
    assert.notEqual(savedUser.password, "password123");
    assert.equal(await bcrypt.compare("password123", savedUser.password), true);
});

test("register handles duplicate key errors", async (t) => {
    t.mock.method(User, "findOne", async () => null);

    t.mock.method(User, "create", async () => {
        const error = new Error("Duplicate email");
        error.code = 11000;
        throw error;
    });

    const res = createResponse();

    await register(createRequest({
        fullName: "Alex Smith",
        email: "test@example.com",
        password: "password123"
    }), res);

    assert.equal(res.statusCode, 409);
    assert.equal(res.body.error, "Email is already registered");
});

test("register handles unexpected server errors", async (t) => {
    t.mock.method(User, "findOne", async () => {
        throw new Error("Database failure");
    });

    t.mock.method(console, "error", () => {});

    const res = createResponse();

    await register(createRequest({
        fullName: "Alex Smith",
        email: "test@example.com",
        password: "password123"
    }), res);

    assert.equal(res.statusCode, 500);
    assert.equal(res.body.error, "Server error during registration");
});

// LOGIN TESTS

test("login rejects missing fields", async () => {
    const res = createResponse();

    await login(createRequest({ email: "test@example.com" }), res);

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.error, "Please provide email and password");
});

test("login rejects users that do not exist", async (t) => {
    t.mock.method(User, "findOne", () => ({
        select: async () => null
    }));

    const res = createResponse();

    await login(createRequest({
        email: "missing@example.com",
        password: "password123"
    }), res);

    assert.equal(res.statusCode, 401);
    assert.equal(res.body.error, "Invalid email or password");
});

test("login rejects incorrect passwords", async (t) => {
    const hashedPassword = await bcrypt.hash("correct-password", 10);

    t.mock.method(User, "findOne", () => ({
        select: async () => ({
            _id: "user-1",
            password: hashedPassword
        })
    }));

    const res = createResponse();

    await login(createRequest({
        email: "test@example.com",
        password: "wrong-password"
    }), res);

    assert.equal(res.statusCode, 401);
    assert.equal(res.body.error, "Invalid email or password");
});

test("login succeeds and returns a valid JWT", async (t) => {
    const hashedPassword = await bcrypt.hash("password123", 10);

    const user = {
        _id: "user-123",
        fullName: "Alex Smith",
        email: "test@example.com",
        password: hashedPassword,
        role: "user"
    };

    let searchedEmail;

    t.mock.method(User, "findOne", (query) => {
        searchedEmail = query.email;

        return {
            select: async () => user
        };
    });

    const res = createResponse();

    await login(createRequest({
        email: "  TEST@EXAMPLE.COM  ",
        password: "password123"
    }), res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.message, "Login successful");
    assert.equal(searchedEmail, "test@example.com");
    assert.equal(res.body.user.id, "user-123");
    assert.equal(res.body.user.email, "test@example.com");

    const decoded = jwt.verify(res.body.token, process.env.JWT_SECRET);

    assert.equal(decoded.id, "user-123");
    assert.equal(decoded.role, "user");
});
