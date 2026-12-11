const express = require("express");

const {createCaregiverProfile,
        updateCaregiverProfile,
        getCaregiverProfile,
        searchCaregivers,
        getPublicCaregiverProfile
} = require("../controllers/caregiver.controller");

const {protect,authorize} = require("../middlewares/auth.middleware");

const router = express.Router();



// router.use(protect);
// router.use(authorize("caregiver"));


// ---------- Public routes ----------
// Customers (and anyone) can browse and view approved caregivers.
router.get("/search", searchCaregivers);
router.get("/:id/public", getPublicCaregiverProfile);

// ---------- Caregiver self routes ----------
// Order matters: define /profile routes BEFORE /:id/public is fine,
// but "/search" and "/:id/public" don't collide with "/profile".
router.post("/profile",protect,authorize("caregiver"), createCaregiverProfile);
router.put("/profile",protect,authorize("caregiver"),  updateCaregiverProfile);
router.get("/profile",protect,authorize("caregiver"),  getCaregiverProfile);

module.exports = router;
