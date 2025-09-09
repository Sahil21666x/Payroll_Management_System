import React, { useEffect, useState } from "react";
import { api } from "../api";

const MySalary = () => {
  const [salaries, setSalaries] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    api.getSalarySlips(token)
      .then((data) => setSalaries(data))
      .catch((err) => console.error(err));
  }, []);

  // Implement downloadSlip using api.js if endpoint is available

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">My Salary Slips</h2>
      <table className="w-full border rounded-lg shadow-sm">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-2">Month</th>
            <th className="p-2">Year</th>
            <th className="p-2">Net Salary</th>
            <th className="p-2">Action</th>
          </tr>
        </thead>
        <tbody>
          {salaries.map((s) => (
            <tr key={s._id} className="border-b">
              <td className="p-2">{s.month}</td>
              <td className="p-2">{s.year}</td>
              <td className="p-2">₹{s.net_salary}</td>
              <td className="p-2">
                <button
                  onClick={() => downloadSlip(s._id)}
                  className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                >
                  Download PDF
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default MySalary;
