
const CaregiverProfile = require("../models/caregiverProfile.model");
const User = require("../models/user.model");

// Create caregiver profile.
async function createCaregiverProfile(req, res) {
    const existingProfile = await CaregiverProfile.findOne({
        userId: req.user._id
    });

    if (existingProfile) {
        return res.status(409).json({
            success: false,
            message: "Caregiver profile already exists"
        });
    }

    const {
        experience,
        serviceTypes,
        hourlyRate
    } = req.body;

    if (
        experience === undefined ||
        !Array.isArray(serviceTypes) ||
        serviceTypes.length === 0 ||
        hourlyRate === undefined
    ) {
        return res.status(400).json({
            success: false,
            message: "Experience, service types and hourly rate are required"
        });
    }

    const profile = await CaregiverProfile.create({
        userId: req.user._id,
        ...req.body,
        verificationStatus: "pending",
        averageRating: 0,
        totalReviews: 0
    });

    res.status(201).json({
        success: true,
        message: "Caregiver profile created. Verification pending.",
        profile
    });
}

// Update caregiver's editable profile fields.
async function updateCaregiverProfile(req, res) {
    const allowedFields = [
        "experience",
        "serviceTypes",
        "skills",
        "qualifications",
        "certifications",
        "serviceAreas",
        "hourlyRate",
        "availability",
        "about"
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

    const profile = await CaregiverProfile.findOneAndUpdate(
        { userId: req.user._id },
        { $set: updates },
        { new: true, runValidators: true }
    );

    if (!profile) {
        return res.status(404).json({
            success: false,
            message: "Caregiver profile not found"
        });
    }

    res.status(200).json({
        success: true,
        message: "Caregiver profile updated",
        profile
    });
}

// Get logged-in caregiver's profile.
async function getCaregiverProfile(req, res) {
    const profile = await CaregiverProfile.findOne({
        userId: req.user._id
    }).populate("userId", "name email phone profileImage");

    if (!profile) {
        return res.status(404).json({
            success: false,
            message: "Caregiver profile not found"
        });
    }

    res.status(200).json({
        success: true,
        profile
    });
}

// Public: search approved caregivers with filters.
async function searchCaregivers(req, res) {
    const {
        serviceType,
        minRating,
        maxRate,
        city,
        search,
        page = 1,
        limit = 10
    } = req.query;

    // Only approved caregivers are visible to customers.
    const filter = {
        verificationStatus: "approved"
    };

    if (serviceType) {
        filter.serviceTypes = serviceType;
    }

    if (minRating !== undefined) {
        const parsedMinRating = Number(minRating);

        if (!Number.isNaN(parsedMinRating)) {
            filter.averageRating = { $gte: parsedMinRating };
        }
    }

    if (maxRate !== undefined) {
        const parsedMaxRate = Number(maxRate);

        if (!Number.isNaN(parsedMaxRate)) {
            filter.hourlyRate = { $lte: parsedMaxRate };
        }
    }

    if (city) {
        filter.serviceAreas = { $regex: city, $options: "i" };
    }

    // Safe pagination.
    const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.min(50, Math.max(1, Number(limit) || 10));
    const skip = (pageNumber - 1) * limitNumber;

    const profiles = await CaregiverProfile.find(filter)
        .populate("userId", "name profileImage isActive")
        .select(
            "experience serviceTypes skills serviceAreas hourlyRate " +
            "averageRating totalReviews about userId"
        )
        .sort({ averageRating: -1, totalReviews: -1 })
        .skip(skip)
        .limit(limitNumber);

    // Remove profiles whose user was deleted, deactivated, or whose
    // name doesn't match an optional text search.
    const cleaned = profiles.filter(function (profile) {
        if (!profile.userId || profile.userId.isActive === false) {
            return false;
        }

        if (search) {
            const name = (profile.userId.name || "").toLowerCase();
            const query = search.toLowerCase();

            if (!name.includes(query)) {
                return false;
            }
        }

        return true;
    });

    const total = await CaregiverProfile.countDocuments(filter);

    res.status(200).json({
        success: true,
        count: cleaned.length,
        total: total,
        page: pageNumber,
        limit: limitNumber,
        caregivers: cleaned
    });
}

// Public: view a single caregiver's public profile.
async function getPublicCaregiverProfile(req, res) {
    const caregiverId = req.params.id;

    const profile = await CaregiverProfile.findOne({
        userId: caregiverId,
        verificationStatus: "approved"
    }).populate("userId", "name profileImage isActive");

    if (!profile) {
        return res.status(404).json({
            success: false,
            message: "Approved caregiver not found"
        });
    }

    if (!profile.userId || profile.userId.isActive === false) {
        return res.status(404).json({
            success: false,
            message: "Caregiver account is not active"
        });
    }

    res.status(200).json({
        success: true,
        profile
    });
}

module.exports = {
    createCaregiverProfile,
    updateCaregiverProfile,
    getCaregiverProfile,
    searchCaregivers,
    getPublicCaregiverProfile
};
