
const mongoose = require("mongoose");

// Handle errors in one common place.
function errorHandler(err, req, res, next) {
    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";

    // Mongoose validation error.
    if (err.name === "ValidationError") {
        statusCode = 400;
        message = Object.values(err.errors)
            .map(function(error) {
                return error.message;
            })
            .join(", ");
    }

    // Invalid MongoDB ObjectId.
    if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid resource ID";
    }

    // Duplicate unique field.
    if (err.code === 11000) {
        statusCode = 409;
        message = "Duplicate value already exists";
    }

    // JWT errors.
    if (err.name === "JsonWebTokenError" ||
        err.name === "TokenExpiredError") {
        statusCode = 401;
        message = "Invalid or expired token";
    }

    // Log full error on server, but don't expose internals to users.
    console.error(err);

    res.status(statusCode).json({
        success: false,
        message: message
    });
}

// Handle routes that do not exist.
function notFound(req, res, next) {
    const error = new Error("Route not found: " + req.originalUrl);
    error.statusCode = 404;
    next(error);
}

module.exports = {
    errorHandler,
    notFound
};
