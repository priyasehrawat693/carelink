
const express = require("express");

const {
    getPendingDocuments,
    approveDocument,
    rejectDocument,
    approveCaregiver,
    getAllUsers,
    getAllBookings,
    rejectCaregiver
} = require("../controllers/admin.controller");

const {
    protect,
    authorize
} = require("../middlewares/auth.middleware");

const router = express.Router();

router.use(protect);
router.use(authorize("admin"));


// User management
router.get("/users", getAllUsers);
// Booking monitoring
router.get("/bookings", getAllBookings);

// Document verification
router.get("/documents/pending", getPendingDocuments);
router.patch("/documents/:id/approve", approveDocument);
router.patch("/documents/:id/reject", rejectDocument);

// Caregiver profile verification
router.patch("/caregivers/:id/approve", approveCaregiver);
router.patch("/caregivers/:id/reject", rejectCaregiver);

module.exports = router;
