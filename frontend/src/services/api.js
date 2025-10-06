import axios from "axios";
const API = axios.create({ baseURL: "http://localhost:5000/api" });
export const signup = (data) => API.post("/auth/signup", data);
export const signin = (data) => API.post("/auth/signin", data);
export const addReport = (formData, token) => API.post("/reports/add",
    formData, {
    headers: {
        Authorization: `Bearer ${token}`, "Content-Type":
            "multipart/form-data"
    }
});
export const getReportsNear = (lat, lng, max = 5000) => API.get(`/reports/near?lat=${lat}&lng=${lng}&max=${max}`);
export const updateStatus = (id, status, token) => API.patch(`/reports/${id}/status`, { status }, { headers: { Authorization: `Bearer ${token}` } });
export const deleteReport = (id, token) => API.delete(`/reports/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
});