
const express = require("express");

const {
    getNotifications,
    markNotificationRead,
    markAllNotificationsRead
} = require("../controllers/notification.controller");

const { protect } = require("../middlewares/auth.middleware");

const router = express.Router();

router.use(protect);

router.get("/", getNotifications);
router.patch("/read-all", markAllNotificationsRead);
router.patch("/:id/read", markNotificationRead);

module.exports = router;
