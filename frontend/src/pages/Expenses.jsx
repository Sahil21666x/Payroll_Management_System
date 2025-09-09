
import React, { useEffect, useState } from "react";
import { api } from "../api";

const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No auth token found");
      const params = statusFilter !== "all" ? `?status=${statusFilter}` : "";
      const data = await apiRequest(`/expenses${params}`, "GET", null, token);
      setExpenses(data.expenses);
    } catch (err) {
      setError(err.message || "Failed to fetch expenses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
    // eslint-disable-next-line
  }, [statusFilter]);

  const handleStatusUpdate = async (id, status) => {
    const token = localStorage.getItem("token");
    setActionLoading(id + status);
    try {
      await apiRequest(`/expenses/${id}/status`, "PUT", { status }, token);
      fetchExpenses();
    } catch (err) {
      alert(err.message || "Failed to update status");
    } finally {
      setActionLoading("");
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Expenses</h2>
      <div className="mb-4 flex flex-wrap gap-2 items-center">
        <label className="font-medium">Filter by status:</label>
        <select
          className="border rounded px-2 py-1"
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        >
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>
      {loading ? (
        <p>Loading expenses...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : expenses.length === 0 ? (
        <p>No expenses found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border text-sm">
            <thead>
              <tr className="bg-gray-100">
                <th className="border px-2 py-2">Employee</th>
                <th className="border px-2 py-2">Amount</th>
                <th className="border px-2 py-2">Category</th>
                <th className="border px-2 py-2">Description</th>
                <th className="border px-2 py-2">Month</th>
                <th className="border px-2 py-2">Year</th>
                <th className="border px-2 py-2">Receipt</th>
                <th className="border px-2 py-2">Status</th>
                <th className="border px-2 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map(exp => (
                <tr key={exp._id} className="hover:bg-gray-50">
                  <td className="border px-2 py-2">
                    {exp.employee?.profile?.firstName} {exp.employee?.profile?.lastName}
                  </td>
                  <td className="border px-2 py-2">
                    ₹{exp.amount}
                  </td>
                  <td className="border px-2 py-2 capitalize">{exp.category}</td>
                  <td className="border px-2 py-2">{exp.description}</td>
                  <td className="border px-2 py-2">{exp.month}</td>
                  <td className="border px-2 py-2">{exp.year}</td>
                  <td className="border px-2 py-2">
                    {exp.receipt ? (
                      <a href={exp.receipt} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">View</a>
                    ) : "-"}
                  </td>
                  <td className="border px-2 py-2">
                    <span className={`px-2 py-1 rounded text-xs ${exp.status === "pending" ? "bg-yellow-100 text-yellow-800" : exp.status === "approved" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>{exp.status}</span>
                  </td>
                  <td className="border px-2 py-2">
                    {exp.status === "pending" && (
                      <div className="flex gap-2">
                        <button
                          className="bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700 disabled:opacity-50"
                          disabled={actionLoading === exp._id + "approved"}
                          onClick={() => handleStatusUpdate(exp._id, "approved")}
                        >
                          {actionLoading === exp._id + "approved" ? "Approving..." : "Approve"}
                        </button>
                        <button
                          className="bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700 disabled:opacity-50"
                          disabled={actionLoading === exp._id + "rejected"}
                          onClick={() => handleStatusUpdate(exp._id, "rejected")}
                        >
                          {actionLoading === exp._id + "rejected" ? "Rejecting..." : "Reject"}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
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

export default Expenses;
