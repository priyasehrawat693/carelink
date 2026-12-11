
const User = require("../models/user.model");
const CustomerProfile = require("../models/customerProfile.model");
const CaregiverProfile = require("../models/caregiverProfile.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Generate JWT and send it through an HTTP-only cookie.
function sendToken(user, res, statusCode, message) {
    const token = jwt.sign(
        {
            id: user._id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "7d"
        }
    );

    res.status(statusCode)
        .cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })
        .json({
            success: true,
            message: message,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
}

// Register a new customer or caregiver.
async function register(req, res) {
    const { name, email, password, phone, role } = req.body;

    if (!name || !email || !password || !phone || !role) {
        return res.status(400).json({
            success: false,
            message: "All fields are required"
        });
    }

    if (!["customer", "caregiver"].includes(role)) {
        return res.status(400).json({
            success: false,
            message: "Invalid role"
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            success: false,
            message: "Password must contain at least 8 characters"
        });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
        email: normalizedEmail
    });

    if (existingUser) {
        return res.status(409).json({
            success: false,
            message: "Email already registered"
        });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        phone: phone.trim(),
        role: role
    });

    // Create the corresponding empty profile.
    if (role === "customer") {
        await CustomerProfile.create({
            userId: user._id
        });
    } else {
        // Caregiver must complete this profile before offering services.
        // Required profile fields are collected through a separate API.
        // Do not create an incomplete CaregiverProfile here.
    }

    sendToken(user, res, 201, "Registration successful");
}

// Login an existing user.
async function login(req, res) {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Email and password are required"
        });
    }

    const user = await User.findOne({
        email: email.trim().toLowerCase()
    }).select("+password");

    if (!user) {
        return res.status(401).json({
            success: false,
            message: "Invalid email or password"
        });
    }

    const isPasswordCorrect = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordCorrect) {
        return res.status(401).json({
            success: false,
            message: "Invalid email or password"
        });
    }

    if (!user.isActive) {
        return res.status(403).json({
            success: false,
            message: "Your account is inactive"
        });
    }

    sendToken(user, res, 200, "Login successful");
}

// Logout user by clearing the authentication cookie.
async function logout(req, res) {
    res.status(200)
        .clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
        })
        .json({
            success: true,
            message: "Logout successful"
        });
}

// Return currently logged-in user's basic details.
async function getMe(req, res) {
    res.status(200).json({
        success: true,
        user: req.user
    });
}

module.exports = {
    register,
    login,
    logout,
    getMe
};
