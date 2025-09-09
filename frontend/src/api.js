// api.js
// Utility functions for connecting frontend to backend API

const BASE_URL = "http://localhost:5000/api";

export async function apiRequest(endpoint, method = "GET", body = null, token = null) {
  const headers = {
    "Content-Type": "application/json",
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const options = {
    method,
    headers,
  };
  if (body) options.body = JSON.stringify(body);

  const response = await fetch(`${BASE_URL}${endpoint}`, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "API Error");
  return data;
}

// Example API endpoints
export const api = {
  login: (body) => apiRequest("/auth/login", "POST", body),
  register: (body) => apiRequest("/auth/register", "POST", body),
  getProfile: (token) => apiRequest("/auth/me", "GET", null, token),
  getEmployeeStats: (token) => apiRequest("/users/stats/dashboard", "GET", null, token),
  getEmployeeList: (token) => apiRequest("/users", "GET", null, token),
  getExpenses: (token) => apiRequest("/expenses/my-expenses", "GET", null, token),
  submitExpense: (body, token) => apiRequest("/expenses", "POST", body, token),
  getSalarySlips: (token) => apiRequest("/salary/my-slips", "GET", null, token),
};
