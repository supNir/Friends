import axios from "axios";
import { API_BASE_URL } from "../constants/config";

const API_URL = "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Добавляем токен к запросам
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  login: (credentials) => api.post("/auth/login", credentials),
  register: (userData) => api.post("/auth/register", userData),
};

export const petsAPI = {
  getAll: () => api.get("/pets"),
  getById: (id) => api.get(`/pets/${id}`),
  create: (petData) => api.post("/pets", petData),
  update: (id, petData) => api.put(`/pets/${id}`, petData),
  delete: (id) => api.delete(`/pets/${id}`),
};

export const applicationsAPI = {
  create: (applicationData) => api.post("/applications", applicationData),
  getByUser: () => api.get("/applications/user"),
  getAll: () => api.get("/applications"),
  updateStatus: (id, status) =>
    api.put(`/applications/${id}/status`, { status }),
};

export const servicesAPI = {
  getAll: () => api.get("/services"),
  create: (serviceData) => api.post("/services", serviceData),
  update: (id, serviceData) => api.put(`/services/${id}`, serviceData),
  delete: (id) => api.delete(`/services/${id}`),
};

export const medicalRecordsAPI = {
  getByPetId: (petId) => api.get(`/medical-records/${petId}`),
  create: (recordData) => api.post("/medical-records", recordData),
};

export const newsAPI = {
  getAll: () => api.get("/news"),
  getById: (id) => api.get(`/news/${id}`),
  create: (newsData) => api.post("/news", newsData),
};

export const reviewsAPI = {
  getByPetId: (petId) => api.get(`/reviews/${petId}`),
  create: (reviewData) => api.post("/reviews", reviewData),
};

export const serviceAppointmentsAPI = {
  create: (appointmentData) =>
    api.post("/service-appointments", appointmentData),
  getByUser: () => api.get("/service-appointments/user"),
  updateStatus: (id, status) =>
    api.put(`/service-appointments/${id}/status`, { status }),
};

export const fetchPets = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/get_pets.php`);
    console.log(response.data);
  } catch (error) {
    console.error("Error fetching pets:", error);
  }
};
