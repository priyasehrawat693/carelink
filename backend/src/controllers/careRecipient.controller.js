
const CareRecipient = require("../models/careRecipient.model");

// Add a care recipient.
async function addCareRecipient(req, res) {
    const {
        name,
        relationshipWithCustomer,
        careCategory
    } = req.body;

    if (!name || !relationshipWithCustomer || !careCategory) {
        return res.status(400).json({
            success: false,
            message: "Name, relationship and care category are required"
        });
    }

    const recipient = await CareRecipient.create({
        ...req.body,
        customerId: req.user._id
    });

    res.status(201).json({
        success: true,
        message: "Care recipient added",
        recipient
    });
}

// Get only the logged-in customer's active recipients.
async function getCareRecipients(req, res) {
    const recipients = await CareRecipient.find({
        customerId: req.user._id,
        isActive: true
    });

    res.status(200).json({
        success: true,
        count: recipients.length,
        recipients
    });
}

// Update a recipient owned by the logged-in customer.
async function updateCareRecipient(req, res) {
    const allowedFields = [
        "name",
        "dateOfBirth",
        "gender",
        "relationshipWithCustomer",
        "careCategory",
        "careRequirements",
        "allergies",
        "mobilityLevel",
        "emergencyContact"
    ];

    const updates = {};

    allowedFields.forEach(function(field) {
        if (req.body[field] !== undefined) {
            updates[field] = req.body[field];
        }
    });

    if (Object.keys(updates).length === 0) {
        return res.status(400).json({
            success: false,
            message: "No valid fields provided"
        });
    }

    const recipient = await CareRecipient.findOneAndUpdate(
        {
            _id: req.params.id,
            customerId: req.user._id,
            isActive: true
        },
        { $set: updates },
        { new: true, runValidators: true }
    );

    if (!recipient) {
        return res.status(404).json({
            success: false,
            message: "Care recipient not found"
        });
    }

    res.status(200).json({
        success: true,
        message: "Care recipient updated",
        recipient
    });
}

// Soft delete: keep historical booking references intact.
async function deleteCareRecipient(req, res) {
    const recipient = await CareRecipient.findOneAndUpdate(
        {
            _id: req.params.id,
            customerId: req.user._id,
            isActive: true
        },
        { isActive: false },
        { new: true }
    );

    if (!recipient) {
        return res.status(404).json({
            success: false,
            message: "Care recipient not found"
        });
    }

    res.status(200).json({
        success: true,
        message: "Care recipient deactivated"
    });
}

module.exports = {
    addCareRecipient,
    getCareRecipients,
    updateCareRecipient,
    deleteCareRecipient
};
