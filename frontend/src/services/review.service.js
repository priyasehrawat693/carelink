import api from "./api";

// Customer: submit a review for a completed booking.
export async function createReview(data) {
    const response = await api.post("/reviews", data);
    return response.data;
}

// Public: get all reviews for a caregiver.
export async function getCaregiverReviews(caregiverId) {
    const response = await api.get(`/reviews/caregiver/${caregiverId}`);
    return response.data;
}