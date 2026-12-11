
const express = require("express");

const {
    createReview,
    getCaregiverReviews
} = require("../controllers/review.controller");

const {
    protect,
    authorize
} = require("../middlewares/auth.middleware");

const router = express.Router();

// Public route
router.get("/caregiver/:caregiverId", getCaregiverReviews);

// Protected customer route
router.post("/", protect, authorize("customer"), createReview);

module.exports = router;
