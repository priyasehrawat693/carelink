import api from "./api";

// Customer: create a booking request.
export async function createBooking(data) {
    const response = await api.post("/bookings", data);
    return response.data;
}

// Customer: get own bookings.
export async function getMyCustomerBookings() {
    const response = await api.get("/bookings/customer");
    return response.data;
}

// Caregiver: get own bookings.
export async function getMyCaregiverBookings() {
    const response = await api.get("/bookings/caregiver");
    return response.data;
}

// Caregiver: accept or reject a pending booking.
export async function updateBookingStatus(id, status) {
    const response = await api.patch(`/bookings/${id}/status`, { status });
    return response.data;
}

// Customer: cancel a booking.
export async function cancelBooking(id, cancellationReason) {
    const response = await api.patch(`/bookings/${id}/cancel`, {
        cancellationReason,
    });
    return response.data;
}

// Caregiver: mark as in progress.
export async function startBooking(id) {
    const response = await api.patch(`/bookings/${id}/start`);
    return response.data;
}

// Caregiver: mark as completed.
export async function completeBooking(id) {
    const response = await api.patch(`/bookings/${id}/complete`);
    return response.data;
}