import { apiFetch } from "./client";

export function listTasks(token) {
  return apiFetch("/api/tasks", { token });
}

export function createTask(token, body) {
  return apiFetch("/api/tasks", { method: "POST", token, body });
}

export function updateTask(token, id, body) {
  return apiFetch(`/api/tasks/${id}`, { method: "PUT", token, body });
}

export function deleteTask(token, id) {
  return apiFetch(`/api/tasks/${id}`, { method: "DELETE", token });
}

export function completeTask(token, id) {
  return apiFetch(`/api/tasks/${id}/complete`, { method: "POST", token });
}

