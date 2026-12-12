require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const connectDB = require("./config/db");
const giftRoutes = require("./routes/giftRoutes");
const authRoutes = require("./routes/authRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const adminRoutes = require("./routes/adminRoutes");
const protect = require("./middleware/authMiddleware");
const { sanitize, apiLimiter } = require("./middleware/securityMiddleware");

const app = express();
const PORT = process.env.PORT || 5000;

app.set("trust proxy", 1);
app.use(helmet());
app.use(cors());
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
app.use("/api/v1/admin", adminRoutes);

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