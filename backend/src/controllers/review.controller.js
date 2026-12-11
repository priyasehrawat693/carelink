
const Review = require("../models/review.model");
const Booking = require("../models/booking.model");
const CaregiverProfile = require("../models/caregiverProfile.model");

// Add a review for a completed booking.
async function createReview(req, res) {
    const { bookingId, rating, comment } = req.body;

    if (!bookingId || rating === undefined) {
        return res.status(400).json({
            success: false,
            message: "Booking ID and rating are required"
        });
    }

    const numericRating = Number(rating);

    if (
        !Number.isInteger(numericRating) ||
        numericRating < 1 ||
        numericRating > 5
    ) {
        return res.status(400).json({
            success: false,
            message: "Rating must be a whole number from 1 to 5"
        });
    }

    const booking = await Booking.findOne({
        _id: bookingId,
        customerId: req.user._id,
        status: "completed"
    });

    if (!booking) {
        return res.status(404).json({
            success: false,
            message: "Completed booking not found"
        });
    }

    const existingReview = await Review.findOne({
        bookingId: booking._id
    });

    if (existingReview) {
        return res.status(409).json({
            success: false,
            message: "You have already reviewed this booking"
        });
    }

    const review = await Review.create({
        bookingId: booking._id,
        customerId: req.user._id,
        caregiverId: booking.caregiverId,
        rating: numericRating,
        comment: comment || ""
    });

    // Recalculate caregiver rating from all their reviews.
    const result = await Review.aggregate([
        {
            $match: {
                caregiverId: booking.caregiverId
            }
        },
        {
            $group: {
                _id: null,
                averageRating: { $avg: "$rating" },
                totalReviews: { $sum: 1 }
            }
        }
    ]);

    if (result.length > 0) {
        await CaregiverProfile.findOneAndUpdate(
            { userId: booking.caregiverId },
            {
                averageRating: Number(result[0].averageRating.toFixed(2)),
                totalReviews: result[0].totalReviews
            }
        );
    }

    res.status(201).json({
        success: true,
        message: "Review submitted",
        review
    });
}

// Get reviews for a caregiver.
async function getCaregiverReviews(req, res) {
    const reviews = await Review.find({
        caregiverId: req.params.caregiverId
    })
        .populate("customerId", "name profileImage")
        .sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        count: reviews.length,
        reviews
    });
}

module.exports = {
    createReview,
    getCaregiverReviews
};
