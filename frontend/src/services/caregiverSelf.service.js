import api from "./api";

// Get the logged-in caregiver's own profile.
export async function getMyCaregiverProfile() {
    const response = await api.get("/caregiver/profile");
    return response.data;
}

// Create the logged-in caregiver's profile (first time only).
export async function createCaregiverProfile(data) {
    const response = await api.post("/caregiver/profile", data);
    return response.data;
}

// Update the logged-in caregiver's profile.
export async function updateCaregiverProfile(data) {
    const response = await api.put("/caregiver/profile", data);
    return response.data;
}