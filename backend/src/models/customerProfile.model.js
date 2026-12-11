const mongoose = require("mongoose");

const customerProfileSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },

        address: {
            type: String,
            default: ""
        },

        city: {
            type: String,
            default: ""
        },

        state: {
            type: String,
            default: ""
        },

        pincode: {
            type: String,
            default: ""
        },

        alternatePhone: {
            type: String,
            default: ""
        },

        bio: {
            type: String,
            default: ""
        }
    },
    { timestamps: true }
);

const CustomerProfile = mongoose.model(
    "CustomerProfile",
    customerProfileSchema
);

module.exports = CustomerProfile;