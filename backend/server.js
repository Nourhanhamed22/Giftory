require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const connectDB = require("./config/db");
const giftRoutes = require("./routes/giftRoutes");
const authRoutes = require("./routes/authRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const quizResultRoutes = require("./routes/quizResultRoutes");
const adminRoutes = require("./routes/adminRoutes");
const protect = require("./middleware/authMiddleware");
const { sanitize, apiLimiter } = require("./middleware/securityMiddleware");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 5000;

// Only these websites may call the API from a browser.
// On Vercel set CORS_ORIGINS to a comma separated list of origins.
const allowedOrigins = (
    process.env.CORS_ORIGINS ||
    "https://giftory-frontend.vercel.app,http://127.0.0.1:5500,http://localhost:5500"
)
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

app.set("trust proxy", 1);
app.use(helmet());
app.use(cors({
    origin(origin, callback) {
        // Requests without an Origin header (curl, same-origin, server to server) are allowed.
        // Any other site gets no CORS headers, so the browser blocks it.
        callback(null, !origin || allowedOrigins.includes(origin));
    }
}));
app.use("/api", apiLimiter);
app.use(express.json());
app.use(sanitize);

app.get("/api/v1/health", (req, res) => {
    res.status(200).json({ status: "ok" });
});

app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "ok" });
});

app.get("/api/v1/auth/profile", protect, (req, res) => {
    res.status(200).json({
        message: "Access granted",
        user: req.user
    });
});

app.use("/api/v1/gifts", giftRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/wishlist", wishlistRoutes);
app.use("/api/v1/quiz-results", quizResultRoutes);
app.use("/api/v1/admin", adminRoutes);

// Must stay after all routes: 404 for unknown routes, then the error handler.
app.use(notFound);
app.use(errorHandler);

connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error(error.message);
        process.exit(1);
    });