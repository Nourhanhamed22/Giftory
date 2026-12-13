const { rateLimit } = require("express-rate-limit");
const mongoSanitize = require("@exortek/express-mongo-sanitize");

const blockedKeys = ["__proto__", "constructor", "prototype"];

const cleanKeys = (value) => {
    if (Array.isArray(value)) {
        return value.map(cleanKeys);
    }

    if (value && typeof value === "object") {
        return Object.fromEntries(
            Object.entries(value)
                .filter(([key]) => !key.startsWith("$") && !key.includes(".") && !blockedKeys.includes(key))
                .map(([key, item]) => [key, cleanKeys(item)])
        );
    }

    return value;
};

const skipLimit = () =>
    process.env.DISABLE_RATE_LIMIT === "true" && process.env.NODE_ENV !== "production";

const createLimiter = (windowMs, limit, message) =>
    rateLimit({
        windowMs,
        limit,
        skip: skipLimit,
        standardHeaders: "draft-8",
        legacyHeaders: false,
        message: { message }
    });

const sanitize = mongoSanitize({ customSanitizer: cleanKeys });

const apiLimiter = createLimiter(15 * 60 * 1000, 100, "Too many requests, please try again later");

const loginLimiter = createLimiter(15 * 60 * 1000, 5, "Too many login attempts, please try again after 15 minutes");

const registerLimiter = createLimiter(60 * 60 * 1000, 5, "Too many registration attempts, please try again after an hour");

module.exports = {
    sanitize,
    apiLimiter,
    loginLimiter,
    registerLimiter
};