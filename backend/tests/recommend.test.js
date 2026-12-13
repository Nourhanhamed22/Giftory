const test = require("node:test");
const assert = require("node:assert/strict");

const Gift = require("../models/Gift");
const { recommendGifts } = require("../controllers/giftController");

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

function makeGift(id, fields) {
    return {
        id,
        price: 100,
        recipients: [],
        occasions: [],
        interests: [],
        ...fields,
        toObject() {
            const { toObject, ...plain } = this;
            return plain;
        }
    };
}

function mockGifts(t, gifts) {
    return t.mock.method(Gift, "find", () => ({
        populate: async () => gifts
    }));
}

test("recommendGifts sorts gifts by score, highest first, and adds the score", async (t) => {
    mockGifts(t, [
        makeGift(1, { recipients: ["her"], price: 900 }),
        makeGift(2, {
            recipients: ["her"],
            occasions: ["birthday"],
            interests: ["beauty"],
            price: 450
        }),
        makeGift(3, { occasions: ["birthday"], price: 300 })
    ]);
    const res = createResponse();

    await recommendGifts(
        {
            query: {
                recipient: "her",
                occasion: "birthday",
                interest: "beauty",
                budget: "0-500"
            }
        },
        res
    );

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.count, 3);
    assert.deepEqual(res.body.data.map((gift) => gift.id), [2, 3, 1]);
    assert.deepEqual(res.body.data.map((gift) => gift.score), [10, 5, 3]);
});

test("recommendGifts excludes gifts with score 0", async (t) => {
    mockGifts(t, [
        makeGift(1, { recipients: ["her"] }),
        makeGift(2, { recipients: ["kids"] })
    ]);
    const res = createResponse();

    await recommendGifts({ query: { recipient: "kids" } }, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.count, 1);
    assert.equal(res.body.data[0].id, 2);
    assert.equal(res.body.data[0].score, 3);
});

test("recommendGifts orders gifts with the same score by id", async (t) => {
    mockGifts(t, [
        makeGift(5, { recipients: ["her"] }),
        makeGift(2, { recipients: ["her"] })
    ]);
    const res = createResponse();

    await recommendGifts({ query: { recipient: "her" } }, res);

    assert.deepEqual(res.body.data.map((gift) => gift.id), [2, 5]);
});

test("recommendGifts gives 2 points for a gift inside the budget, including 2000-up", async (t) => {
    mockGifts(t, [
        makeGift(1, { price: 2400 }),
        makeGift(2, { price: 500 })
    ]);
    const res = createResponse();

    await recommendGifts({ query: { budget: "2000-up" } }, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.count, 1);
    assert.equal(res.body.data[0].id, 1);
    assert.equal(res.body.data[0].score, 2);
});

test("recommendGifts returns 400 when no criteria is provided", async (t) => {
    const find = mockGifts(t, []);
    const res = createResponse();

    await recommendGifts({ query: {} }, res);

    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.body, {
        message: "Provide at least one of: recipient, occasion, budget, interest"
    });
    assert.equal(find.mock.callCount(), 0);
});

test("recommendGifts returns 400 for an invalid budget", async (t) => {
    mockGifts(t, []);

    for (const budget of ["abc", "500-100", "-5-10"]) {
        const res = createResponse();

        await recommendGifts({ query: { budget } }, res);

        assert.equal(res.statusCode, 400);
        assert.deepEqual(res.body, { message: "Invalid budget value" });
    }
});

test("recommendGifts returns 400 for non-text query values", async (t) => {
    const find = mockGifts(t, []);

    for (const recipient of [["a", "b"], { $ne: "x" }]) {
        const res = createResponse();

        await recommendGifts({ query: { recipient } }, res);

        assert.equal(res.statusCode, 400);
        assert.deepEqual(res.body, { message: "Invalid query" });
    }

    assert.equal(find.mock.callCount(), 0);
});

test("recommendGifts returns 500 when the database fails", async (t) => {
    t.mock.method(Gift, "find", () => {
        throw new Error("Database down");
    });
    const res = createResponse();

    await recommendGifts({ query: { recipient: "her" } }, res);

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, {
        message: "Server error while loading recommendations"
    });
});
