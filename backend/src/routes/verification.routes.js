
const express = require("express");

const {
    submitVerificationDocument,
    getMyVerificationDocuments
} = require("../controllers/verification.controller");

const {
    protect,
    authorize
} = require("../middlewares/auth.middleware");

const router = express.Router();

router.use(protect);
router.use(authorize("caregiver"));

router.post("/submit", submitVerificationDocument);
router.get("/my-documents", getMyVerificationDocuments);

module.exports = router;
