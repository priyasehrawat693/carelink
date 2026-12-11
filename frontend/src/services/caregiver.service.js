import api from "./api";

// Public: search approved caregivers with optional filters.
export async function searchCaregivers(params = {}) {
    const response = await api.get("/caregiver/search", {
        params
    });

    return response.data;
}

// Public: fetch a single caregiver's public profile.
export async function getPublicCaregiverProfile(caregiverId) {
    const response = await api.get(
        `/caregiver/${caregiverId}/public`
    );

    return response.data;
}
