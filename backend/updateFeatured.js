
const path = require("path");
const mongoose = require("mongoose");

require("dotenv").config({ path: path.join(__dirname, ".env") });
require("dotenv").config();

const Gift = require("./models/Gift");
const uri = process.env.MONGO_URI || process.env.MONGODB_URI;

async function updateFeatured() {
  if (!uri) {
    throw new Error("MongoDB connection string not found.");
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  const result = await Gift.updateMany(
    { id: { $in: [1, 2, 3, 7] } },
    { $set: { featured: true } }
  );

  console.log(`Matched ${result.matchedCount} gift(s)`);
  console.log(`Updated ${result.modifiedCount} gift(s)`);
}

updateFeatured()
  .then(async () => {
    await mongoose.disconnect();
    console.log("Featured gifts updated");
    process.exit(0);
  })
  .catch(async (error) => {
    console.error("Update failed:", error.message);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  });
