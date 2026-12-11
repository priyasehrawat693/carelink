// backend/scripts/seedAdmin.js
//
// Creates a single admin user in the database.
// Safe to run multiple times — it will not duplicate an admin.
//
// Usage:
//   node scripts/seedAdmin.js
//
// Optional env vars (or defaults):
//   ADMIN_NAME=CareLink Admin
//   ADMIN_EMAIL=admin@carelink.com
//   ADMIN_PASSWORD=Admin@12345
//   ADMIN_PHONE=0000000000

require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("../src/models/user.model");

const ADMIN_NAME = process.env.ADMIN_NAME || "CareLink Admin";
const ADMIN_EMAIL =
    (process.env.ADMIN_EMAIL || "admin@carelink.com").trim().toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Admin@12345";
const ADMIN_PHONE = process.env.ADMIN_PHONE || "0000000000";

async function seedAdmin() {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is not set in .env");
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not set in .env");
        }

        console.log("Connecting to MongoDB...");
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected.");

        // Check whether an admin already exists.
        const existingAdmin = await User.findOne({ role: "admin" });

        if (existingAdmin) {
            console.log("An admin already exists:");
            console.log("  Email:", existingAdmin.email);
            console.log("  Name: ", existingAdmin.name);
            console.log("No new admin created.");
            await mongoose.disconnect();
            process.exit(0);
        }

        // Check whether the target email is already in use (by any role).
        const existingUser = await User.findOne({ email: ADMIN_EMAIL });

        if (existingUser) {
            throw new Error(
                "A user with email " +
                    ADMIN_EMAIL +
                    " already exists with role \"" +
                    existingUser.role +
                    "\". " +
                    "Choose a different ADMIN_EMAIL in .env, or update that user's role in the DB."
            );
        }

        // Hash the password the same way auth.controller.js does.
        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

        const admin = await User.create({
            name: ADMIN_NAME,
            email: ADMIN_EMAIL,
            password: hashedPassword,
            phone: ADMIN_PHONE,
            role: "admin",
            isEmailVerified: true,
            isActive: true,
        });

        console.log("\nAdmin user created successfully:");
        console.log("  Name:  ", admin.name);
        console.log("  Email: ", admin.email);
        console.log("  Phone: ", admin.phone);
        console.log("  Role:  ", admin.role);
        console.log("\nYou can now log in at /login with:");
        console.log("  Email:    " + ADMIN_EMAIL);
        console.log("  Password: " + ADMIN_PASSWORD);
        console.log("\n⚠  Change the password after first login (in a future update).");

        await mongoose.disconnect();
        process.exit(0);
    } catch (error) {
        console.error("Seed failed:", error.message);
        try {
            await mongoose.disconnect();
        } catch (_) {
            // ignore
        }
        process.exit(1);
    }
}

seedAdmin();