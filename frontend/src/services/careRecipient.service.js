import api from "./api";

export async function getCareRecipients() {
    const response = await api.get("/care-recipients");
    return response.data;
}

export async function addCareRecipient(data) {
    const response = await api.post("/care-recipients", data);
    return response.data;
}

export async function updateCareRecipient(id, data) {
    const response = await api.put(`/care-recipients/${id}`, data);
    return response.data;
}

export async function deleteCareRecipient(id) {
    const response = await api.delete(`/care-recipients/${id}`);
    return response.data;
}