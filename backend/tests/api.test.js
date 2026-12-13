
// Automated API integration tests for Giftory.
// Uses Node.js built-in test runner; no extra packages are required.
//
// IMPORTANT: Run these tests against a dedicated TEST database only.
//
// Terminal 1 (PowerShell):
//   $env:MONGO_URI = "<TEST_DATABASE_URI>"
//   $env:PORT = "5055"
//   $env:DISABLE_RATE_LIMIT = "true"
//   npm run dev
//
// Terminal 2 (PowerShell):
//   $env:TEST_BASE_URL = "http://localhost:5055/api/v1"
//   node --test tests/api.test.js
//
// The test database must be seeded with the 9 gifts before running.
// Each run creates temporary accounts using unique email addresses.
// NEVER use the real giftory database for test seeding.

const { test, describe } = require("node:test");
const assert = require("node:assert/strict");

const BASE =
  process.env.TEST_BASE_URL || "http://localhost:5055/api/v1";

async function call(method, path, { body, token } = {}) {
  const headers = {};

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  return {
    status: response.status,
    data
  };
}

const stamp = Date.now();

const user = {
  fullName: "Test User",
  email: `test${stamp}@giftory.test`,
  password: "Password123"
};

let token = "";

// All API tests are skipped when TEST_BASE_URL is not configured.
describe(
  "API Integration Tests",
  { skip: !process.env.TEST_BASE_URL },
  () => {

    // ------------------------------------------------------------
    // Health
    // ------------------------------------------------------------

    test("TC-01 health check returns ok", async () => {
      const { status, data } = await call("GET", "/health");

      assert.equal(status, 200);
      assert.equal(data.status, "ok");
    });

    // ------------------------------------------------------------
    // Gifts API
    // ------------------------------------------------------------

    test("TC-02 GET /gifts returns the 9 seeded gifts", async () => {
      const { status, data } = await call("GET", "/gifts");

      assert.equal(status, 200);
      assert.equal(data.count, 9);
      assert.equal(data.data.length, 9);
    });

    test("TC-03 every gift has all required fields", async () => {
      const { data } = await call("GET", "/gifts");

      for (const gift of data.data) {
        for (const field of [
          "id",
          "name",
          "description",
          "price",
          "image",
          "category",
          "occasions",
          "recipients"
        ]) {
          assert.notEqual(
            gift[field],
            undefined,
            `gift ${gift.id} is missing ${field}`
          );
        }
      }
    });

    test("TC-04 filter by recipient returns only matching gifts", async () => {
      const { status, data } = await call(
        "GET",
        "/gifts?recipient=mother"
      );

      assert.equal(status, 200);
      assert.ok(data.data.length > 0);
      assert.ok(
        data.data.every((gift) =>
          gift.recipients.includes("mother")
        )
      );
    });

    test("TC-05 filter by occasion returns only matching gifts", async () => {
      const { status, data } = await call(
        "GET",
        "/gifts?occasion=birthday"
      );

      assert.equal(status, 200);
      assert.ok(data.data.length > 0);
      assert.ok(
        data.data.every((gift) =>
          gift.occasions.includes("birthday")
        )
      );
    });

    test("TC-06 filter by budget range 0-500", async () => {
      const { status, data } = await call(
        "GET",
        "/gifts?budget=0-500"
      );

      assert.equal(status, 200);
      assert.ok(data.data.length > 0);
      assert.ok(
        data.data.every(
          (gift) => gift.price >= 0 && gift.price <= 500
        )
      );
    });

    test("TC-07 open budget 2000-up returns gifts of 2000 or more", async () => {
      const { status, data } = await call(
        "GET",
        "/gifts?budget=2000-up"
      );

      assert.equal(status, 200);
      assert.ok(data.data.length > 0);
      assert.ok(
        data.data.every((gift) => gift.price >= 2000)
      );
    });

    test("TC-08 combined filters (recipient + occasion + budget)", async () => {
      const { status, data } = await call(
        "GET",
        "/gifts?recipient=mother&occasion=birthday&budget=0-1000"
      );

      assert.equal(status, 200);

      assert.ok(
        data.data.every(
          (gift) =>
            gift.recipients.includes("mother") &&
            gift.occasions.includes("birthday") &&
            gift.price <= 1000
        )
      );
    });

    test("TC-09 search finds a gift by name", async () => {
      const { status, data } = await call(
        "GET",
        "/gifts?search=watch"
      );

      assert.equal(status, 200);
      assert.ok(
        data.data.some(
          (gift) => gift.name === "Classic Watch"
        )
      );
    });

    test("TC-10 invalid budgets are rejected with 400", async () => {
      for (const budget of [
        "-100-500",
        "abc",
        "500",
        "900-100",
        "100-",
        "a-b"
      ]) {
        const { status } = await call(
          "GET",
          `/gifts?budget=${encodeURIComponent(budget)}`
        );

        assert.equal(
          status,
          400,
          `budget "${budget}" should be 400`
        );
      }
    });

    test("TC-11 GET /gifts/:id returns one gift", async () => {
      const { status, data } = await call(
        "GET",
        "/gifts/1"
      );

      assert.equal(status, 200);
      assert.equal(data.data.id, 1);
      assert.equal(data.data.name, "Kraft Gift Box");
    });

    test("TC-12 invalid gift ids are rejected with 400", async () => {
      for (const id of ["abc", "1.5", "0", "-3"]) {
        const { status } = await call(
          "GET",
          `/gifts/${id}`
        );

        assert.equal(
          status,
          400,
          `id "${id}" should be 400`
        );
      }
    });

    test("TC-13 unknown gift id returns 404", async () => {
      const { status } = await call(
        "GET",
        "/gifts/9999"
      );

      assert.equal(status, 404);
    });

    // ------------------------------------------------------------
    // Authentication API
    // ------------------------------------------------------------

    test("TC-14 register rejects invalid data", async () => {
      const shortName = await call(
        "POST",
        "/auth/register",
        {
          body: {
            ...user,
            fullName: "ab"
          }
        }
      );

      assert.equal(shortName.status, 400);

      const badEmail = await call(
        "POST",
        "/auth/register",
        {
          body: {
            ...user,
            email: "not-an-email"
          }
        }
      );

      assert.equal(badEmail.status, 400);

      const shortPassword = await call(
        "POST",
        "/auth/register",
        {
          body: {
            ...user,
            password: "123"
          }
        }
      );

      assert.equal(shortPassword.status, 400);
    });

    test("TC-15 register creates an account (201) and never returns the password", async () => {
      const { status, data } = await call(
        "POST",
        "/auth/register",
        { body: user }
      );

      assert.equal(status, 201);
      assert.ok(
        !JSON.stringify(data).toLowerCase().includes("password")
      );
    });

    test("TC-16 registering the same email again returns 409", async () => {
      const { status } = await call(
        "POST",
        "/auth/register",
        { body: user }
      );

      assert.equal(status, 409);
    });

    test("TC-17 login with a wrong password returns 401", async () => {
      const { status } = await call(
        "POST",
        "/auth/login",
        {
          body: {
            email: user.email,
            password: "WrongPass123"
          }
        }
      );

      assert.equal(status, 401);
    });

    test("TC-18 login returns a token", async () => {
      const { status, data } = await call(
        "POST",
        "/auth/login",
        {
          body: {
            email: user.email,
            password: user.password
          }
        }
      );

      assert.equal(status, 200);
      assert.equal(typeof data.token, "string");
      assert.equal(data.user.email, user.email);

      token = data.token;
    });

    test("TC-19 protected profile route needs a valid token", async () => {
      const noToken = await call(
        "GET",
        "/auth/profile"
      );

      assert.equal(noToken.status, 401);

      const badToken = await call(
        "GET",
        "/auth/profile",
        { token: "not.a.token" }
      );

      assert.equal(badToken.status, 401);

      const ok = await call(
        "GET",
        "/auth/profile",
        { token }
      );

      assert.equal(ok.status, 200);
    });

    // ------------------------------------------------------------
    // Wishlist API
    // ------------------------------------------------------------

    test("TC-20 wishlist routes need a token (401)", async () => {
      assert.equal(
        (await call("GET", "/wishlist")).status,
        401
      );

      assert.equal(
        (
          await call("POST", "/wishlist", {
            body: { giftId: 1 }
          })
        ).status,
        401
      );

      assert.equal(
        (await call("DELETE", "/wishlist/1")).status,
        401
      );

      assert.equal(
        (await call("DELETE", "/wishlist")).status,
        401
      );
    });

    test("TC-21 a new user starts with an empty wishlist", async () => {
      const { status, data } = await call(
        "GET",
        "/wishlist",
        { token }
      );

      assert.equal(status, 200);
      assert.equal(data.count, 0);
      assert.deepEqual(data.data, []);
    });

    test("TC-22 add a gift to the wishlist (201)", async () => {
      const { status, data } = await call(
        "POST",
        "/wishlist",
        {
          token,
          body: { giftId: 3 }
        }
      );

      assert.equal(status, 201);
      assert.deepEqual(data.giftIds, [3]);
    });

    test("TC-23 adding the same gift twice does not create a duplicate", async () => {
      const { status, data } = await call(
        "POST",
        "/wishlist",
        {
          token,
          body: { giftId: 3 }
        }
      );

      assert.equal(status, 200);
      assert.deepEqual(data.giftIds, [3]);
    });

    test("TC-24 invalid giftId is rejected (400) and missing gift gives 404", async () => {
      for (const giftId of ["abc", 1.5, 0, -2]) {
        const { status } = await call(
          "POST",
          "/wishlist",
          {
            token,
            body: { giftId }
          }
        );

        assert.equal(
          status,
          400,
          `giftId ${giftId} should be 400`
        );
      }

      assert.equal(
        (
          await call("POST", "/wishlist", {
            token,
            body: {}
          })
        ).status,
        400
      );

      assert.equal(
        (
          await call("POST", "/wishlist", {
            token,
            body: { giftId: 9999 }
          })
        ).status,
        404
      );
    });

    test("TC-25 GET /wishlist returns full gift objects in the order added", async () => {
      await call(
        "POST",
        "/wishlist",
        {
          token,
          body: { giftId: 1 }
        }
      );

      const { status, data } = await call(
        "GET",
        "/wishlist",
        { token }
      );

      assert.equal(status, 200);
      assert.equal(data.count, 2);

      assert.deepEqual(
        data.data.map((gift) => gift.id),
        [3, 1]
      );

      assert.equal(
        typeof data.data[0].name,
        "string"
      );
    });

    test("TC-26 remove one gift from the wishlist", async () => {
      const { status, data } = await call(
        "DELETE",
        "/wishlist/3",
        { token }
      );

      assert.equal(status, 200);
      assert.deepEqual(data.giftIds, [1]);
    });

    test("TC-27 removing a gift that is not saved returns 404, bad id returns 400", async () => {
      assert.equal(
        (
          await call("DELETE", "/wishlist/3", {
            token
          })
        ).status,
        404
      );

      assert.equal(
        (
          await call("DELETE", "/wishlist/abc", {
            token
          })
        ).status,
        400
      );
    });

    test("TC-28 each user has a separate wishlist", async () => {
      const other = {
        fullName: "Other User",
        email: `other${stamp}@giftory.test`,
        password: "Password123"
      };

      await call(
        "POST",
        "/auth/register",
        { body: other }
      );

      const login = await call(
        "POST",
        "/auth/login",
        {
          body: {
            email: other.email,
            password: other.password
          }
        }
      );

      const { data } = await call(
        "GET",
        "/wishlist",
        { token: login.data.token }
      );

      assert.equal(data.count, 0);
    });

    test("TC-29 clear removes every gift from the wishlist", async () => {
      const cleared = await call(
        "DELETE",
        "/wishlist",
        { token }
      );

      assert.equal(cleared.status, 200);

      const { data } = await call(
        "GET",
        "/wishlist",
        { token }
      );

      assert.equal(data.count, 0);
    });

  }
);
