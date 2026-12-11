
const Booking = require("../models/booking.model");
const CaregiverProfile = require("../models/caregiverProfile.model");
const CareRecipient = require("../models/careRecipient.model");
const Notification = require("../models/notification.model");

// Create a booking request.
async function createBooking(req, res) {
    const {
        caregiverId,
        careRecipientId,
        serviceType,
        bookingDate,
        startTime,
        endTime,
        serviceAddress,
        careInstructions
    } = req.body;

    if (
        !caregiverId ||
        !careRecipientId ||
        !serviceType ||
        !bookingDate ||
        !startTime ||
        !endTime ||
        !serviceAddress
    ) {
        return res.status(400).json({
            success: false,
            message: "Please provide all required booking details"
        });
    }

    // Verify that the recipient belongs to this customer.
    const recipient = await CareRecipient.findOne({
        _id: careRecipientId,
        customerId: req.user._id,
        isActive: true
    });

    if (!recipient) {
        return res.status(404).json({
            success: false,
            message: "Care recipient not found"
        });
    }

    // Only approved caregivers can receive bookings.
    const caregiverProfile = await CaregiverProfile.findOne({
        userId: caregiverId,
        verificationStatus: "approved"
    });

    if (!caregiverProfile) {
        return res.status(404).json({
            success: false,
            message: "Approved caregiver not found"
        });
    }

    if (!caregiverProfile.serviceTypes.includes(serviceType)) {
        return res.status(400).json({
            success: false,
            message: "Caregiver does not provide this service"
        });
    }

    // Validate time format and duration.
    const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (!timePattern.test(startTime) || !timePattern.test(endTime)) {
        return res.status(400).json({
            success: false,
            message: "Invalid time format. Use HH:mm"
        });
    }

    const startMinutes = Number(startTime.slice(0, 2)) * 60 +
        Number(startTime.slice(3, 5));

    const endMinutes = Number(endTime.slice(0, 2)) * 60 +
        Number(endTime.slice(3, 5));

    if (endMinutes <= startMinutes) {
        return res.status(400).json({
            success: false,
            message: "End time must be after start time"
        });
    }

    const date = new Date(bookingDate);

    if (Number.isNaN(date.getTime())) {
        return res.status(400).json({
            success: false,
            message: "Invalid booking date"
        });
    }

    // Compare calendar dates in UTC to avoid accepting a past date.
    const requestedDay = new Date(Date.UTC(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate()
    ));

    const today = new Date();
    const todayDay = new Date(Date.UTC(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
    ));

    if (requestedDay < todayDay) {
        return res.status(400).json({
            success: false,
            message: "Booking date cannot be in the past"
        });
    }

    // Calculate amount on the server; never trust client-sent amount.
    const durationHours = (endMinutes - startMinutes) / 60;
    const hourlyRate = caregiverProfile.hourlyRate;
    const totalAmount = durationHours * hourlyRate;

    // Check existing accepted or ongoing booking time conflicts.
    const requestedStart = startMinutes;
    const requestedEnd = endMinutes;

    const existingBookings = await Booking.find({
        caregiverId: caregiverId,
        bookingDate: {
            $gte: requestedDay,
            $lt: new Date(requestedDay.getTime() + 24 * 60 * 60 * 1000)
        },
        status: { $in: ["accepted", "in_progress"] }
    });

    const hasConflict = existingBookings.some(function(booking) {
        const oldStart = Number(booking.startTime.slice(0, 2)) * 60 +
            Number(booking.startTime.slice(3, 5));

        const oldEnd = Number(booking.endTime.slice(0, 2)) * 60 +
            Number(booking.endTime.slice(3, 5));

        return requestedStart < oldEnd && requestedEnd > oldStart;
    });

    if (hasConflict) {
        return res.status(409).json({
            success: false,
            message: "Caregiver already has a booking at this time"
        });
    }

    const booking = await Booking.create({
        customerId: req.user._id,
        caregiverId: caregiverId,
        careRecipientId: careRecipientId,
        serviceType: serviceType,
        bookingDate: requestedDay,
        startTime: startTime,
        endTime: endTime,
        serviceAddress: serviceAddress,
        careInstructions: careInstructions || "",
        hourlyRate: hourlyRate,
        totalAmount: totalAmount
    });

    await Notification.create({
        userId: caregiverId,
        bookingId: booking._id,
        message: "You have received a new booking request.",
        type: "booking_request"
    });

    res.status(201).json({
        success: true,
        message: "Booking request sent",
        booking
    });
}

// Get bookings for the logged-in customer.
async function getCustomerBookings(req, res) {
    const bookings = await Booking.find({
        customerId: req.user._id
    })
        .populate("caregiverId", "name profileImage")
        .populate("careRecipientId", "name relationshipWithCustomer");

    res.status(200).json({
        success: true,
        count: bookings.length,
        bookings
    });
}

// Get bookings for the logged-in caregiver.
async function getCaregiverBookings(req, res) {
    const bookings = await Booking.find({
        caregiverId: req.user._id
    })
        .populate("customerId", "name")
        .populate("careRecipientId", "name careCategory");

    res.status(200).json({
        success: true,
        count: bookings.length,
        bookings
    });
}

// Caregiver accepts or rejects a pending booking.
async function updateBookingStatus(req, res) {
    const { status } = req.body;

    if (!["accepted", "rejected"].includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Status must be accepted or rejected"
        });
    }

    const booking = await Booking.findOne({
        _id: req.params.id,
        caregiverId: req.user._id,
        status: "pending"
    });

    if (!booking) {
        return res.status(404).json({
            success: false,
            message: "Pending booking not found"
        });
    }

    if (status === "accepted") {
        const requestedStart = Number(booking.startTime.slice(0, 2)) * 60 +
            Number(booking.startTime.slice(3, 5));

        const requestedEnd = Number(booking.endTime.slice(0, 2)) * 60 +
            Number(booking.endTime.slice(3, 5));

        const sameDayBookings = await Booking.find({
            caregiverId: req.user._id,
            _id: { $ne: booking._id },
            bookingDate: booking.bookingDate,
            status: { $in: ["accepted", "in_progress"] }
        });

        const conflict = sameDayBookings.some(function(item) {
            const oldStart = Number(item.startTime.slice(0, 2)) * 60 +
                Number(item.startTime.slice(3, 5));

            const oldEnd = Number(item.endTime.slice(0, 2)) * 60 +
                Number(item.endTime.slice(3, 5));

            return requestedStart < oldEnd && requestedEnd > oldStart;
        });

        if (conflict) {
            return res.status(409).json({
                success: false,
                message: "This time slot is no longer available"
            });
        }
    }

    booking.status = status;
    await booking.save();

    await Notification.create({
        userId: booking.customerId,
        bookingId: booking._id,
        message: status === "accepted"
            ? "Your booking has been accepted."
            : "Your booking has been rejected.",
        type: status === "accepted"
            ? "booking_accepted"
            : "booking_rejected"
    });

    res.status(200).json({
        success: true,
        message: "Booking status updated",
        booking
    });
}

// Customer cancels a pending or accepted booking.
async function cancelBooking(req, res) {
    const { cancellationReason } = req.body;

    const booking = await Booking.findOne({
        _id: req.params.id,
        customerId: req.user._id,
        status: { $in: ["pending", "accepted"] }
    });

    if (!booking) {
        return res.status(404).json({
            success: false,
            message: "Cancellable booking not found"
        });
    }

    booking.status = "cancelled";
    booking.cancelledBy = req.user._id;
    booking.cancellationReason = cancellationReason || "";

    await booking.save();

    await Notification.create({
        userId: booking.caregiverId,
        bookingId: booking._id,
        message: "A customer has cancelled a booking.",
        type: "booking_cancelled"
    });

    res.status(200).json({
        success: true,
        message: "Booking cancelled",
        booking
    });
}

// Caregiver marks an accepted booking as in progress.
async function startBooking(req, res) {
    const booking = await Booking.findOneAndUpdate(
        {
            _id: req.params.id,
            caregiverId: req.user._id,
            status: "accepted"
        },
        {
            status: "in_progress"
        },
        {
            new: true
        }
    );

    if (!booking) {
        return res.status(404).json({
            success: false,
            message: "Accepted booking not found"
        });
    }

    res.status(200).json({
        success: true,
        message: "Booking started",
        booking
    });
}

// Caregiver marks an ongoing booking as completed.
async function completeBooking(req, res) {
    const booking = await Booking.findOneAndUpdate(
        {
            _id: req.params.id,
            caregiverId: req.user._id,
            status: "in_progress"
        },
        {
            status: "completed",
            completedAt: new Date()
        },
        {
            new: true
        }
    );

    if (!booking) {
        return res.status(404).json({
            success: false,
            message: "Ongoing booking not found"
        });
    }

    await Notification.create({
        userId: booking.customerId,
        bookingId: booking._id,
        message: "Your booking has been marked as completed.",
        type: "booking_completed"
    });

    res.status(200).json({
        success: true,
        message: "Booking completed",
        booking
    });
}

module.exports = {
    createBooking,
    getCustomerBookings,
    getCaregiverBookings,
    updateBookingStatus,
    cancelBooking,
    startBooking,
    completeBooking
};
