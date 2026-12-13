const test = require("node:test");
const assert = require("node:assert/strict");

const { notFound, errorHandler } = require("../middleware/errorHandler");

function createResponse() {
    return {
        statusCode: null,
        body: null,
        headersSent: false,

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

test("notFound returns 404 for unknown routes", () => {
    const res = createResponse();

    notFound({}, res);

    assert.equal(res.statusCode, 404);
    assert.deepEqual(res.body, { error: "Route not found" });
});

test("errorHandler returns 400 for invalid JSON", () => {
    const res = createResponse();

    errorHandler(
        { type: "entity.parse.failed" },
        {},
        res,
        () => {}
    );

    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.body, { error: "Invalid JSON body" });
});

test("errorHandler returns 400 for Mongoose CastError", () => {
    const res = createResponse();

    errorHandler(
        { name: "CastError" },
        {},
        res,
        () => {}
    );

    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.body, {
        error: "Invalid value in the request"
    });
});

test("errorHandler returns 400 for Mongoose ValidationError", () => {
    const res = createResponse();
    const error = {
        name: "ValidationError",
        message: "Validation failed"
    };

    errorHandler(error, {}, res, () => {});

    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.body, { error: "Validation failed" });
});

test("errorHandler preserves other 4xx status codes", () => {
    const res = createResponse();

    errorHandler(
        { status: 413, message: "Payload too large" },
        {},
        res,
        () => {}
    );

    assert.equal(res.statusCode, 413);
    assert.deepEqual(res.body, { error: "Payload too large" });
});

test("errorHandler hides internal details for server errors", () => {
    const res = createResponse();
    const originalConsoleError = console.error;

    console.error = () => {};

    try {
        errorHandler(
            { message: "Database connection failed" },
            {},
            res,
            () => {}
        );
    } finally {
        console.error = originalConsoleError;
    }

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, { error: "Server error" });
});

test("errorHandler forwards errors when headers were already sent", () => {
    const res = createResponse();
    res.headersSent = true;

    const error = new Error("Headers already sent");
    let forwardedError;

    errorHandler(error, {}, res, (err) => {
        forwardedError = err;
    });

    assert.equal(forwardedError, error);
    assert.equal(res.statusCode, null);
    assert.equal(res.body, null);
});
