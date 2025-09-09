
import React, { useEffect, useState } from "react";
import { api } from "../api";

const Reports = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        if (!token) throw new Error("No auth token found");
        const data = await api.getEmployeeStats(token);
        setStats(data);
      } catch (err) {
        setError(err.message || "Failed to fetch stats");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">Reports & Analytics</h2>
      {loading ? (
        <p>Loading analytics...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : stats ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white shadow rounded-lg p-4 flex flex-col items-center">
            <span className="text-3xl font-bold text-blue-600">{stats.totalEmployees}</span>
            <span className="mt-2 text-gray-700">Total Employees</span>
          </div>
          <div className="bg-white shadow rounded-lg p-4 flex flex-col items-center">
            <span className="text-3xl font-bold text-green-600">{stats.activeEmployees}</span>
            <span className="mt-2 text-gray-700">Active Employees</span>
          </div>
          <div className="bg-white shadow rounded-lg p-4 flex flex-col items-center">
            <span className="text-3xl font-bold text-red-600">{stats.inactiveEmployees}</span>
            <span className="mt-2 text-gray-700">Inactive Employees</span>
          </div>
          <div className="bg-white shadow rounded-lg p-4 flex flex-col items-center">
            <span className="text-3xl font-bold text-purple-600">{stats.totalAdmins}</span>
            <span className="mt-2 text-gray-700">Total Admins</span>
          </div>
        </div>
      ) : (
        <p>No analytics data found.</p>
      )}
    </div>
  );
};

export default Reports;
