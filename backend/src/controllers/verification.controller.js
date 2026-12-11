
const VerificationDocument = require("../models/verificationDocument.model");

// Submit a document for verification.
// documentUrl must come from a trusted file-storage service.
async function submitVerificationDocument(req, res) {
    const { documentType, documentUrl } = req.body;

    if (!documentType || !documentUrl) {
        return res.status(400).json({
            success: false,
            message: "Document type and document URL are required"
        });
    }

    const document = await VerificationDocument.create({
        caregiverId: req.user._id,
        documentType: documentType,
        documentUrl: documentUrl
    });

    res.status(201).json({
        success: true,
        message: "Document submitted for verification",
        document
    });
}

// Get caregiver's own verification documents.
async function getMyVerificationDocuments(req, res) {
    const documents = await VerificationDocument.find({
        caregiverId: req.user._id
    }).select("-documentUrl");

    res.status(200).json({
        success: true,
        documents
    });
}

module.exports = {
    submitVerificationDocument,
    getMyVerificationDocuments
};
