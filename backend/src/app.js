
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

// Import all routes
const authRoutes = require("./routes/auth.routes");
const customerRoutes = require("./routes/customer.routes");
const caregiverRoutes = require("./routes/caregiver.routes");
const careRecipientRoutes = require("./routes/careRecipient.routes");
const verificationRoutes = require("./routes/verification.routes");
const adminRoutes = require("./routes/admin.routes");
const bookingRoutes = require("./routes/booking.routes");
const reviewRoutes = require("./routes/review.routes");
const notificationRoutes = require("./routes/notification.routes");

// Import error middlewares
const {
    notFound,
    errorHandler
} = require("./middlewares/error.middleware");

// Create Express application
const app = express();

// CORS configuration
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
}));

// Parse incoming JSON data
app.use(express.json());

// Parse form data
app.use(express.urlencoded({ extended: true }));

// Parse cookies
app.use(cookieParser());

// Health check route
app.get("/", function(req, res) {
    res.status(200).json({
        success: true,
        message: "CareLink API is running"
    });
});

// Mount API routes
app.use("/api/auth", authRoutes);
app.use("/api/customer", customerRoutes);
app.use("/api/caregiver", caregiverRoutes);
app.use("/api/care-recipients", careRecipientRoutes);
app.use("/api/verification", verificationRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/notifications", notificationRoutes);

// Handle unknown routes
app.use(notFound);

// Centralized error handler (must be last)
app.use(errorHandler);

module.exports = app;
