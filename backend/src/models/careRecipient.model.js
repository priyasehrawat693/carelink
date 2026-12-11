
const mongoose = require("mongoose");

const careRecipientSchema = new mongoose.Schema(
    {
        customerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        dateOfBirth: {
            type: Date,
            validate: {
                validator: function(value) {
                    return !value || value <= new Date();
                },
                message: "Date of birth cannot be in the future"
            }
        },

        gender: {
            type: String,
            enum: [
                "male",
                "female",
                "other",
                "prefer_not_to_say"
            ]
        },

        relationshipWithCustomer: {
            type: String,
            enum: [
                "self",
                "child",
                "parent",
                "grandparent",
                "spouse",
                "sibling",
                "other"
            ],
            required: true
        },

        careCategory: {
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

        careRequirements: {
            type: String,
            default: ""
        },

        allergies: {
            type: String,
            default: ""
        },

        mobilityLevel: {
            type: String,
            enum: [
                "independent",
                "assisted",
                "wheelchair",
                "bedridden",
                "not_applicable"
            ],
            default: "not_applicable"
        },

        emergencyContact: {
            name: {
                type: String,
                trim: true
            },

            phone: {
                type: String,
                trim: true
            },

            relationship: {
                type: String,
                trim: true
            }
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

const CareRecipient = mongoose.model(
    "CareRecipient",
    careRecipientSchema
);

module.exports = CareRecipient;
