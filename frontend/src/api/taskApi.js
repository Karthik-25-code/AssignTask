import axios from "axios";
const API = axios.create({ baseURL: "http://localhost:5000/api" });

export const fetchTasks = (token, params) =>
  API.get("/tasks", { headers: { Authorization: `Bearer ${token}` }, params });

export const fetchTask = (id, token) =>
  API.get(`/tasks/${id}`, { headers: { Authorization: `Bearer ${token}` } });

export const createTask = (formData, token) =>
  API.post("/tasks", formData, { headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" } });

export const updateTask = (id, formData, token) =>
  API.put(`/tasks/${id}`, formData, { headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" } });

export const deleteTask = (id, token) =>
  API.delete(`/tasks/${id}`, { headers: { Authorization: `Bearer ${token}` } });
