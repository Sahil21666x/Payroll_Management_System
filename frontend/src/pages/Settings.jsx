
import React, { useEffect, useState } from "react";
import { api } from "../api";

const Settings = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [password, setPassword] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const [pwSuccess, setPwSuccess] = useState("");
  const [pwError, setPwError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        if (!token) throw new Error("No auth token found");
        const data = await api.getProfile(token);
        setProfile(data.user || data);
      } catch (err) {
        setError(err.message || "Failed to fetch profile");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handlePasswordChange = async e => {
    e.preventDefault();
    setPwLoading(true);
    setPwSuccess("");
    setPwError("");
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No auth token found");
      // You need to implement this endpoint in backend
      await apiRequest("/auth/change-password", "POST", { password }, token);
      setPwSuccess("Password changed successfully!");
      setPassword("");
    } catch (err) {
      setPwError(err.message || "Failed to change password");
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Settings</h2>
      {loading ? (
        <p>Loading profile...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : profile ? (
        <div className="bg-white shadow rounded-lg p-6 mb-8">
          <h3 className="text-lg font-semibold mb-2">Profile</h3>
          <div className="mb-2"><span className="font-medium">Name:</span> {profile.firstName} {profile.lastName}</div>
          <div className="mb-2"><span className="font-medium">Email:</span> {profile.email}</div>
          <div className="mb-2"><span className="font-medium">Role:</span> {profile.role}</div>
        </div>
      ) : null}
      <form className="bg-white shadow rounded-lg p-6" onSubmit={handlePasswordChange}>
        <h3 className="text-lg font-semibold mb-4">Change Password</h3>
        <input
          type="password"
          className="border rounded px-3 py-2 w-full mb-4"
          placeholder="New password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          disabled={pwLoading}
        >
          {pwLoading ? "Changing..." : "Change Password"}
        </button>
        {pwSuccess && <p className="text-green-600 mt-2">{pwSuccess}</p>}
        {pwError && <p className="text-red-600 mt-2">{pwError}</p>}
      </form>
    </div>
  );
};

async function apiRequest(endpoint, method = "GET", body = null, token = null) {
  const BASE_URL = "http://localhost:5000/api";
  const headers = {
    "Content-Type": "application/json",
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const options = { method, headers };
  if (body) options.body = JSON.stringify(body);
  const response = await fetch(`${BASE_URL}${endpoint}`, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "API Error");
  return data;
}

export default Settings;
