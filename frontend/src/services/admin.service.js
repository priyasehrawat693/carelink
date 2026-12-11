import api from "./api";

// Get all pending verification documents (with caregiver info).
export async function getPendingDocuments() {
    const response = await api.get("/admin/documents/pending");
    return response.data;
}

// Approve a submitted document.
export async function approveDocument(id) {
    const response = await api.patch(`/admin/documents/${id}/approve`);
    return response.data;
}

// Reject a submitted document.
export async function rejectDocument(id, rejectionReason) {
    const response = await api.patch(`/admin/documents/${id}/reject`, {
        rejectionReason,
    });
    return response.data;
}

// Approve a caregiver profile.
export async function approveCaregiver(caregiverId) {
    const response = await api.patch(
        `/admin/caregivers/${caregiverId}/approve`
    );
    return response.data;
}

// Reject a caregiver profile.
export async function rejectCaregiver(caregiverId, rejectionReason) {
    const response = await api.patch(
        `/admin/caregivers/${caregiverId}/reject`,
        { rejectionReason }
    );
    return response.data;
}

// Get all users.
export async function getAllUsers(params = {}) {
    const response = await api.get("/admin/users", { params });
    return response.data;
}

// Get all bookings.
export async function getAllBookings(params = {}) {
    const response = await api.get("/admin/bookings", { params });
    return response.data;
}