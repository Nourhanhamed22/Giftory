// Creates (or updates) the Admin and Staff demo accounts.
// Run from the backend folder:   npm run seed:users
// Emails and passwords come from .env, never from this file.
// Safe to run again: existing accounts are updated, nothing else is touched.

const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

require("dotenv").config({ path: path.join(__dirname, ".env") });
require("dotenv").config();

const User = require("./models/User");
const uri = process.env.MONGO_URI || process.env.MONGODB_URI;

const accounts = [
  {
    fullName: "Giftory Admin",
    email: process.env.SEED_ADMIN_EMAIL,
    password: process.env.SEED_ADMIN_PASSWORD,
    role: "admin"
  },
  {
    fullName: "Giftory Staff",
    email: process.env.SEED_STAFF_EMAIL,
    password: process.env.SEED_STAFF_PASSWORD,
    role: "staff"
  }
];

async function seedUsers() {
  if (!uri) {
    throw new Error("MongoDB connection string not found. Set MONGO_URI in your .env file.");
  }

  for (const account of accounts) {
    if (!account.email || !account.password) {
      throw new Error(`Missing email or password in .env for the ${account.role} account.`);
    }
    if (account.password.length < 8) {
      throw new Error(`The ${account.role} password must be at least 8 characters.`);
    }
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  for (const account of accounts) {
    const email = account.email.trim().toLowerCase();
    const hashedPassword = await bcrypt.hash(account.password, 12);

    await User.findOneAndUpdate(
      { email },
      {
        $set: {
          fullName: account.fullName,
          password: hashedPassword,
          role: account.role
        }
      },
      { upsert: true }
    );

    console.log(`Ready: ${account.role} -> ${email}`);
  }
}

seedUsers()
  .then(async () => {
    await mongoose.disconnect();
    console.log("User seeding finished");
    process.exit(0);
  })
  .catch(async (error) => {
    console.error("User seeding failed:", error.message);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  });