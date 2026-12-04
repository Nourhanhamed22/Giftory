require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const giftRoutes = require("./routes/giftRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/v1/health", (req, res) => {
    res.status(200).json({ status: "ok" });
});

app.use("/api/v1/gifts", giftRoutes);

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