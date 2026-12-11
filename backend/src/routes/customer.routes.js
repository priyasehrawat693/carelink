
const express = require("express");

const {
    createCustomerProfile,
    updateCustomerProfile,
    getCustomerProfile
} = require("../controllers/customer.controller");

const {
    protect,
    authorize
} = require("../middlewares/auth.middleware");

const router = express.Router();

router.use(protect);
router.use(authorize("customer"));

router.post("/profile", createCustomerProfile);
router.put("/profile", updateCustomerProfile);
router.get("/profile", getCustomerProfile);

module.exports = router;
