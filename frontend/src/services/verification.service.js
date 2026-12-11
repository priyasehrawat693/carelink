import api from "./api";

// Submit a verification document.
// NOTE: the backend expects JSON { documentType, documentUrl } for now.
// When file upload is enabled, switch to FormData.
export async function submitVerificationDocument(data) {
    const response = await api.post("/verification/submit", data);
    return response.data;
}

// Get the logged-in caregiver's own verification documents.
export async function getMyVerificationDocuments() {
    const response = await api.get("/verification/my-documents");
    return response.data;
}