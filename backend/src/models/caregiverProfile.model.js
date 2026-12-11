
const mongoose = require("mongoose");

const caregiverProfileSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },

        experience: {
            type: Number,
            required: true,
            min: 0
        },

        serviceTypes: {
            type: [{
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
                ]
            }],
            required: true,
            validate: {
                validator: function(value) {
                    return value.length > 0;
                },
                message: "Select at least one service type"
            }
        },

        skills: [{
            type: String,
            trim: true
        }],

        qualifications: [{
            type: String,
            trim: true
        }],

        certifications: [{
            type: String,
            trim: true
        }],

        serviceAreas: [{
            type: String,
            trim: true
        }],

        hourlyRate: {
            type: Number,
            required: true,
            min: 0
        },

        availability: [{
            day: {
                type: String,
                enum: [
                    "Monday", "Tuesday", "Wednesday",
                    "Thursday", "Friday", "Saturday", "Sunday"
                ],
                required: true
            },

            startTime: {
                type: String,
                required: true
            },

            endTime: {
                type: String,
                required: true
            }
        }],

        about: {
            type: String,
            default: ""
        },

        verificationStatus: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending"
        },

        averageRating: {
            type: Number,
            default: 0
        },

        totalReviews: {
            type: Number,
            default: 0
        }
    },
    { timestamps: true }
);

const CaregiverProfile = mongoose.model(
    "CaregiverProfile",
    caregiverProfileSchema
);

module.exports = CaregiverProfile;
