
const express = require("express");

const {
    addCareRecipient,
    getCareRecipients,
    updateCareRecipient,
    deleteCareRecipient
} = require("../controllers/careRecipient.controller");

const {
    protect,
    authorize
} = require("../middlewares/auth.middleware");

const router = express.Router();

router.use(protect);
router.use(authorize("customer"));

router.post("/", addCareRecipient);
router.get("/", getCareRecipients);
router.put("/:id", updateCareRecipient);
router.delete("/:id", deleteCareRecipient);

module.exports = router;
