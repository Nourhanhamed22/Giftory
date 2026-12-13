const test = require("node:test");
const assert = require("node:assert/strict");

const QuizResult = require("../models/QuizResult");
const {
    saveQuizResult,
    getMyQuizResults
} = require("../controllers/quizResultController");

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

test("saveQuizResult saves the answers for the logged in user", async (t) => {
    const create = t.mock.method(QuizResult, "create", async (doc) => doc);
    const res = createResponse();

    await saveQuizResult(
        {
            user: { id: "user1" },
            body: { recipient: "her", occasion: "birthday", budget: "0-500" }
        },
        res
    );

    assert.equal(res.statusCode, 201);
    assert.deepEqual(res.body.data, {
        user: "user1",
        recipient: "her",
        occasion: "birthday",
        budget: "0-500"
    });
    assert.equal(create.mock.callCount(), 1);
});

test("saveQuizResult ignores empty answers and unknown fields", async (t) => {
    t.mock.method(QuizResult, "create", async (doc) => doc);
    const res = createResponse();

    await saveQuizResult(
        {
            user: { id: "user1" },
            body: { recipient: "", occasion: "birthday", role: "admin" }
        },
        res
    );

    assert.equal(res.statusCode, 201);
    assert.deepEqual(res.body.data, { user: "user1", occasion: "birthday" });
});

test("saveQuizResult returns 400 when there are no answers", async (t) => {
    const create = t.mock.method(QuizResult, "create", async (doc) => doc);

    for (const body of [{}, undefined, { recipient: "" }]) {
        const res = createResponse();

        await saveQuizResult({ user: { id: "user1" }, body }, res);

        assert.equal(res.statusCode, 400);
        assert.deepEqual(res.body, { message: "Provide at least one answer" });
    }

    assert.equal(create.mock.callCount(), 0);
});

test("saveQuizResult returns 400 for non-text answers", async (t) => {
    const create = t.mock.method(QuizResult, "create", async (doc) => doc);
    const res = createResponse();

    await saveQuizResult(
        { user: { id: "user1" }, body: { recipient: { $ne: "x" } } },
        res
    );

    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.body, { message: "Invalid answers" });
    assert.equal(create.mock.callCount(), 0);
});

test("saveQuizResult returns 400 for a Mongoose ValidationError", async (t) => {
    t.mock.method(QuizResult, "create", async () => {
        const error = new Error("recipient is not a valid value");
        error.name = "ValidationError";
        throw error;
    });
    const res = createResponse();

    await saveQuizResult(
        { user: { id: "user1" }, body: { recipient: "alien" } },
        res
    );

    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.body, { message: "recipient is not a valid value" });
});

test("saveQuizResult returns 500 for other errors", async (t) => {
    t.mock.method(QuizResult, "create", async () => {
        throw new Error("Database down");
    });
    const res = createResponse();

    await saveQuizResult(
        { user: { id: "user1" }, body: { recipient: "her" } },
        res
    );

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, {
        message: "Server error while saving the quiz result"
    });
});

test("getMyQuizResults returns only the results of the logged in user", async (t) => {
    const saved = [{ recipient: "her" }, { recipient: "him" }];
    const find = t.mock.method(QuizResult, "find", () => ({
        sort: () => ({ limit: async () => saved })
    }));
    const res = createResponse();

    await getMyQuizResults({ user: { id: "user1" } }, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.count, 2);
    assert.deepEqual(res.body.data, saved);
    assert.deepEqual(find.mock.calls[0].arguments[0], { user: "user1" });
});

test("getMyQuizResults returns 500 when the database fails", async (t) => {
    t.mock.method(QuizResult, "find", () => {
        throw new Error("Database down");
    });
    const res = createResponse();

    await getMyQuizResults({ user: { id: "user1" } }, res);

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, {
        message: "Server error while loading quiz results"
    });
});
