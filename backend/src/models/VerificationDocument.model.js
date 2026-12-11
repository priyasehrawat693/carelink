
const mongoose = require("mongoose");

const verificationDocumentSchema = new mongoose.Schema(
    {
        caregiverId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        documentType: {
            type: String,
            enum: [
                "identity_proof",
                "address_proof",
                "qualification_certificate",
                "first_aid_certificate",
                "experience_certificate",
                "other"
            ],
            required: true
        },

        documentUrl: {
            type: String,
            required: true
        },

        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending"
        },

        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        rejectionReason: {
            type: String,
            default: ""
        },

        reviewedAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

const VerificationDocument = mongoose.model(
    "VerificationDocument",
    verificationDocumentSchema
);

module.exports = VerificationDocument;
