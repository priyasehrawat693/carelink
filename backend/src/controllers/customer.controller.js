const CustomerProfile = require("../models/customerProfile.model");


// CREATE CUSTOMER PROFILE
async function createCustomerProfile(req, res) {
    try {
        const {
            address,
            city,
            state,
            pincode,
            alternatePhone,
            bio
        } = req.body;

        // Check existing profile
        const existingProfile = await CustomerProfile.findOne({
            userId: req.user._id
        });

        if (existingProfile) {
            return res.status(409).json({
                success: false,
                message: "Customer profile already exists"
            });
        }

        // Create profile
        const profile = await CustomerProfile.create({
            userId: req.user._id,
            address,
            city,
            state,
            pincode,
            alternatePhone,
            bio
        });

        return res.status(201).json({
            success: true,
            message: "Customer profile created successfully",
            profile
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// UPDATE CUSTOMER PROFILE
async function updateCustomerProfile(req, res) {
    try {
        const allowedFields = [
            "address",
            "city",
            "state",
            "pincode",
            "alternatePhone",
            "bio"
        ];

        const updates = {};

        allowedFields.forEach(function (field) {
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

        const profile = await CustomerProfile.findOneAndUpdate(
            { userId: req.user._id },
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: "Customer profile not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Customer profile updated successfully",
            profile
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// GET CUSTOMER PROFILE
async function getCustomerProfile(req, res) {
    try {
        const profile = await CustomerProfile.findOne({
            userId: req.user._id
        }).populate(
            "userId",
            "name email phone profileImage"
        );

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: "Customer profile not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Customer profile fetched successfully",
            profile
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// EXPORT ALL FUNCTIONS
module.exports = {
    createCustomerProfile,
    updateCustomerProfile,
    getCustomerProfile
};
