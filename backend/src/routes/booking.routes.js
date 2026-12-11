
const express = require("express");

const {
    createBooking,
    getCustomerBookings,
    getCaregiverBookings,
    updateBookingStatus,
    cancelBooking,
    startBooking,
    completeBooking
} = require("../controllers/booking.controller");

const {
    protect,
    authorize
} = require("../middlewares/auth.middleware");

const router = express.Router();

router.use(protect);

// Customer routes
router.post("/", authorize("customer"), createBooking);
router.get("/customer", authorize("customer"), getCustomerBookings);
router.patch("/:id/cancel", authorize("customer"), cancelBooking);

// Caregiver routes
router.get("/caregiver", authorize("caregiver"), getCaregiverBookings);
router.patch("/:id/status", authorize("caregiver"), updateBookingStatus);
router.patch("/:id/start", authorize("caregiver"), startBooking);
router.patch("/:id/complete", authorize("caregiver"), completeBooking);

module.exports = router;
