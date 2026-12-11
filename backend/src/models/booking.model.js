
const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
    {
        customerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        caregiverId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        careRecipientId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "CareRecipient",
            required: true
        },

        serviceType: {
            type: String,
            enum: [
                "child_care",
                "elder_care",
                "postnatal_care",
                "accident_recovery",
                "post_surgery_care",
                "disability_support",
                "special_needs",
                "other"
            ],
            required: true
        },

        bookingDate: {
            type: Date,
            required: true
        },

        startTime: {
            type: String,
            required: true,
            match: /^([01]\d|2[0-3]):[0-5]\d$/
        },

        endTime: {
            type: String,
            required: true,
            match: /^([01]\d|2[0-3]):[0-5]\d$/
        },

        serviceAddress: {
            type: String,
            required: true,
            trim: true
        },

        careInstructions: {
            type: String,
            default: ""
        },

        hourlyRate: {
            type: Number,
            required: true,
            min: 0
        },

        totalAmount: {
            type: Number,
            required: true,
            min: 0
        },

        status: {
            type: String,
            enum: [
                "pending",
                "accepted",
                "rejected",
                "cancelled",
                "in_progress",
                "completed"
            ],
            default: "pending"
        },

        cancellationReason: {
            type: String,
            default: ""
        },

        cancelledBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        completedAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

bookingSchema.pre("validate", function() {
    if (this.startTime && this.endTime) {
        if (this.endTime <= this.startTime) {
            this.invalidate(
                "endTime",
                "End time must be after start time"
            );
        }
    }
});

const Booking = mongoose.model("Booking", bookingSchema);

module.exports = Booking;
