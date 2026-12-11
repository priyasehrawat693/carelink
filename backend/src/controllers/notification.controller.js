
const Notification = require("../models/notification.model");

// Get logged-in user's notifications.
async function getNotifications(req, res) {
    const notifications = await Notification.find({
        userId: req.user._id
    }).sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        count: notifications.length,
        notifications
    });
}

// Mark one notification as read.
async function markNotificationRead(req, res) {
    const notification = await Notification.findOneAndUpdate(
        {
            _id: req.params.id,
            userId: req.user._id
        },
        {
            isRead: true
        },
        {
            new: true
        }
    );

    if (!notification) {
        return res.status(404).json({
            success: false,
            message: "Notification not found"
        });
    }

    res.status(200).json({
        success: true,
        message: "Notification marked as read",
        notification
    });
}

// Mark all user's notifications as read.
async function markAllNotificationsRead(req, res) {
    await Notification.updateMany(
        {
            userId: req.user._id,
            isRead: false
        },
        {
            isRead: true
        }
    );

    res.status(200).json({
        success: true,
        message: "All notifications marked as read"
    });
}

module.exports = {
    getNotifications,
    markNotificationRead,
    markAllNotificationsRead
};
