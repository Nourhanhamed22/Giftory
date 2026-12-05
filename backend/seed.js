// Seed script: puts the initial 9 gifts into MongoDB.
// Run from the project root:   node backend/seed.js
// It needs the Gift model (backend/models/Gift.js) and the MongoDB connection string in .env.
// Running it again is safe: it clears the gifts collection first, then inserts the 9 gifts.

const path = require("path");
const mongoose = require("mongoose");

// Load .env from backend/ first, then from the project root (whichever exists).
require("dotenv").config({ path: path.join(__dirname, ".env") });
require("dotenv").config();

const Gift = require("./models/Gift");
const gifts = require("./data/gifts");

// Use the same variable name the server uses. MONGO_URI and MONGODB_URI are both accepted.
const uri = process.env.MONGO_URI || process.env.MONGODB_URI;

async function seed() {
  if (!uri) {
    throw new Error("MongoDB connection string not found. Set MONGO_URI in your .env file.");
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  const removed = await Gift.deleteMany({});
  console.log(`Removed ${removed.deletedCount} old gift(s)`);

  const inserted = await Gift.insertMany(gifts);
  console.log(`Inserted ${inserted.length} gift(s)`);
}

seed()
  .then(async () => {
    await mongoose.disconnect();
    console.log("Seeding finished");
    process.exit(0);
  })
  .catch(async (error) => {
    console.error("Seeding failed:", error.message);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  });
