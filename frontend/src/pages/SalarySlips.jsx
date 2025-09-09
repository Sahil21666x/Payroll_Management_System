// src/components/SalarySlips.jsx
import React, { useEffect, useState } from "react";
import { api } from "../api";

function SalarySlips() {
  const [slips, setSlips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSalarySlips = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No auth token found");
      const data = await api.getSalarySlips(token); // calls /salary/my-slips
      setSlips(data);
    } catch (err) {
      setError(err.message || "Failed to fetch salary slips");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSalarySlips();
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">My Salary Slips</h2>

      {loading ? (
        <p className="text-gray-500">Loading salary slips...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : slips.length === 0 ? (
        <p className="text-gray-600">No salary slips available.</p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {slips.map((slip) => (
            <div
              key={slip._id}
              className="bg-white shadow-md rounded-lg p-4 flex flex-col justify-between hover:shadow-xl transition"
            >
              <div>
                <h3 className="text-lg font-semibold mb-2">
                  {slip.month}/{slip.year}
                </h3>
                <p className="text-gray-700">
                  <span className="font-medium">Basic:</span> ₹{slip.basic}
                </p>
                <p className="text-gray-700">
                  <span className="font-medium">Allowance:</span> ₹
                  {slip.allowance}
                </p>
                <p className="text-gray-700">
                  <span className="font-medium">Deductions:</span> ₹
                  {slip.deductions}
                </p>
                <p className="text-gray-900 font-bold mt-2">
                  Net Salary: ₹{slip.netSalary}
                </p>
              </div>

              <div className="mt-4 flex justify-between items-center">
                <span className="text-sm text-gray-500">
                  Generated on:{" "}
                  {new Date(slip.generatedAt).toLocaleDateString()}
                </span>
                {slip.pdfUrl ? (
                  <a
                    href={slip.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 text-sm"
                  >
                    Download PDF
                  </a>
                ) : (
                  <span className="text-gray-400 text-sm">No PDF</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SalarySlips;
