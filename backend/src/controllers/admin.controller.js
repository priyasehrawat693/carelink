const VerificationDocument = require("../models/verificationDocument.model");
const mongoose = require("mongoose");
const User = require("../models/user.model");
const Booking = require("../models/booking.model");
const CaregiverProfile = require("../models/caregiverProfile.model");
const Notification = require("../models/notification.model");


// Get all users (customers + caregivers) — for admin user management.
async function getAllUsers(req, res) {
    const { role, search } = req.query;

    const filter = {};

    if (role && ["customer", "caregiver", "admin"].includes(role)) {
        filter.role = role;
    }

    if (search && search.trim()) {
        const regex = new RegExp(search.trim(), "i");
        filter.$or = [
            { name: regex },
            { email: regex },
            { phone: regex },
        ];
    }

    const users = await User.find(filter)
        .select("name email phone role profileImage isActive createdAt")
        .sort({ createdAt: -1 });

    // For caregivers, also fetch their verification status
    const caregiverIds = users
        .filter((u) => u.role === "caregiver")
        .map((u) => u._id);

    let caregiverProfiles = [];

    if (caregiverIds.length > 0) {
        caregiverProfiles = await CaregiverProfile.find({
            userId: { $in: caregiverIds },
        }).select("userId verificationStatus averageRating totalReviews");
    }

    const verificationMap = {};
    caregiverProfiles.forEach((p) => {
        verificationMap[p.userId.toString()] = {
            verificationStatus: p.verificationStatus,
            averageRating: p.averageRating,
            totalReviews: p.totalReviews,
        };
    });

    const enriched = users.map((u) => {
        const base = u.toObject();
        if (u.role === "caregiver") {
            const meta = verificationMap[u._id.toString()] || {};
            return { ...base, ...meta };
        }
        return base;
    });

    res.status(200).json({
        success: true,
        count: enriched.length,
        users: enriched,
    });
}

// Get all bookings across the platform — for admin monitoring.
async function getAllBookings(req, res) {
    const { status, search } = req.query;

    const filter = {};

    if (
        status &&
        [
            "pending",
            "accepted",
            "rejected",
            "cancelled",
            "in_progress",
            "completed",
        ].includes(status)
    ) {
        filter.status = status;
    }

    const bookings = await Booking.find(filter)
        .populate("customerId", "name email phone")
        .populate("caregiverId", "name email phone")
        .populate("careRecipientId", "name relationshipWithCustomer")
        .sort({ createdAt: -1 });

    let result = bookings;

    if (search && search.trim()) {
        const q = search.trim().toLowerCase();
        result = bookings.filter((b) => {
            const cust = (b.customerId?.name || "").toLowerCase();
            const care = (b.caregiverId?.name || "").toLowerCase();
            const rec = (b.careRecipientId?.name || "").toLowerCase();
            return (
                cust.includes(q) || care.includes(q) || rec.includes(q)
            );
        });
    }

    res.status(200).json({
        success: true,
        count: result.length,
        bookings: result,
    });
}

// Get all pending verification documents.
// Get all caregivers awaiting admin action:
// - Any caregiver with at least one pending document, OR
// - Any caregiver whose documents are all approved but whose profile
//   is still pending verification.
async function getPendingDocuments(req, res) {
    // 1. Find all caregivers with any pending documents.
    const caregiversWithPendingDocs = await VerificationDocument.distinct(
        "caregiverId",
        { status: "pending" }
    );

    // 2. Find all caregivers with a CaregiverProfile that is still
    //    pending verification.
    const pendingProfiles = await CaregiverProfile.find({
        verificationStatus: "pending"
    }).select("userId");

    const pendingProfileIds = pendingProfiles.map((p) =>
        p.userId.toString()
    );

    // 3. Union of both sets.
    const caregiverIdsSet = new Set([
        ...caregiversWithPendingDocs.map((id) => id.toString()),
        ...pendingProfileIds
    ]);

    const caregiverIds = Array.from(caregiverIdsSet).map(
        (id) => new mongoose.Types.ObjectId(id)
    );

    if (caregiverIds.length === 0) {
        return res.status(200).json({
            success: true,
            count: 0,
            caregivers: [],
            documents: []
        });
    }

    // 4. Get user details for those caregivers.
    const caregivers = await User.find({
        _id: { $in: caregiverIds }
    }).select("name email phone");

    // 5. Get all their documents (any status) so the admin sees the full picture.
    const documents = await VerificationDocument.find({
        caregiverId: { $in: caregiverIds }
    }).select("-documentUrl");

    res.status(200).json({
        success: true,
        count: caregivers.length,
        caregivers,
        documents
    });
}



// Approve a caregiver's submitted document.
async function approveDocument(req, res) {
    const document = await VerificationDocument.findById(
        req.params.id
    );

    if (!document) {
        return res.status(404).json({
            success: false,
            message: "Document not found"
        });
    }

    if (document.status !== "pending") {
        return res.status(400).json({
            success: false,
            message: "Document has already been reviewed"
        });
    }

    document.status = "approved";
    document.reviewedBy = req.user._id;
    document.reviewedAt = new Date();
    document.rejectionReason = "";

    await document.save();

    await Notification.create({
        userId: document.caregiverId,
        message: "Your verification document has been approved.",
        type: "verification_update"
    });

    res.status(200).json({
        success: true,
        message: "Document approved",
        document
    });
}

// Reject a submitted document.
// Replace your existing rejectCaregiver with this version

async function rejectDocument(req, res) {
    const { rejectionReason } = req.body;

    if (!rejectionReason || !rejectionReason.trim()) {
        return res.status(400).json({
            success: false,
            message: "Rejection reason is required"
        });
    }

    const document = await VerificationDocument.findById(
        req.params.id
    );

    if (!document) {
        return res.status(404).json({
            success: false,
            message: "Document not found"
        });
    }

    if (document.status !== "pending") {
        return res.status(400).json({
            success: false,
            message: "Document has already been reviewed"
        });
    }

    document.status = "rejected";
    document.reviewedBy = req.user._id;
    document.reviewedAt = new Date();
    document.rejectionReason = rejectionReason.trim();

    await document.save();

    await Notification.create({
        userId: document.caregiverId,
        message: "Your verification document was rejected. Please check the reason and resubmit.",
        type: "verification_update"
    });

    res.status(200).json({
        success: true,
        message: "Document rejected",
        document
    });
}

// Approve caregiver profile only after required documents are approved.
// For now, this checks that at least one approved document exists.
// We will define exact mandatory document rules separately.

// Approve caregiver profile only after all mandatory documents are approved
// and no pending documents remain.
async function approveCaregiver(req, res) {
    const caregiverId = req.params.id;

    // 1. Define which document types are mandatory before approval.
    //    Adjust this list if your policy changes.
    const mandatoryTypes = [
        "identity_proof",
        "qualification_certificate"
    ];

    // 2. Fetch all approved documents for this caregiver.
    const approvedDocs = await VerificationDocument.find({
        caregiverId: caregiverId,
        status: "approved"
    });

    const approvedTypes = approvedDocs.map(function (doc) {
        return doc.documentType;
    });

    // 3. Check that every mandatory document type has an approved doc.
    const missing = mandatoryTypes.filter(function (type) {
        return !approvedTypes.includes(type);
    });

    if (missing.length > 0) {
        return res.status(400).json({
            success: false,
            message: "Missing approved mandatory documents: " + missing.join(", ")
        });
    }

    // 4. Check that no submitted documents are still pending review.
    const pendingCount = await VerificationDocument.countDocuments({
        caregiverId: caregiverId,
        status: "pending"
    });

    if (pendingCount > 0) {
        return res.status(400).json({
            success: false,
            message: "Caregiver still has pending documents to review"
        });
    }

    // 5. All checks passed — approve the caregiver profile.
    const profile = await CaregiverProfile.findOneAndUpdate(
        {
            userId: caregiverId
        },
        {
            verificationStatus: "approved"
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!profile) {
        return res.status(404).json({
            success: false,
            message: "Caregiver profile not found"
        });
    }

    // 6. Notify the caregiver.
    await Notification.create({
        userId: caregiverId,
        message: "Congratulations! Your caregiver profile has been approved.",
        type: "verification_update"
    });

    res.status(200).json({
        success: true,
        message: "Caregiver approved successfully",
        profile
    });
}


async function rejectCaregiver(req, res) {
    const { rejectionReason } = req.body;

    if (!rejectionReason || !rejectionReason.trim()) {
        return res.status(400).json({
            success: false,
            message: "Rejection reason is required"
        });
    }

    const profile = await CaregiverProfile.findOneAndUpdate(
        {
            userId: req.params.id
        },
        {
            verificationStatus: "rejected"
        },
        {
            new: true
        }
    );

    if (!profile) {
        return res.status(404).json({
            success: false,
            message: "Caregiver profile not found"
        });
    }

    await Notification.create({
        userId: req.params.id,
        message: "Your caregiver profile was rejected. Reason: " + rejectionReason,
        type: "verification_update"
    });

    res.status(200).json({
        success: true,
        message: "Caregiver rejected",
        profile
    });
}

module.exports = {
    getAllUsers,
    getAllBookings,
    getPendingDocuments,
    approveDocument,
    rejectDocument,
    approveCaregiver,
    rejectCaregiver
};
