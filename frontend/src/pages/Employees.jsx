// src/components/Employees.jsx
import React, { useEffect, useState } from "react";
import { api } from "../api";

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No auth token found");
      const data = await api.getEmployeeList(token); // calls /users
      console.log(data);
      
      setEmployees(data.users);
    } catch (err) {
      setError(err.message || "Failed to fetch employees");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Employees</h2>

      {loading ? (
        <p>Loading employees...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : employees.length === 0 ? (
        <p>No employees found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border">
            <thead>
              <tr className="bg-gray-100">
                <th className="border px-4 py-2">Name</th>
                <th className="border px-4 py-2">Email</th>
                <th className="border px-4 py-2">Role</th>
                <th className="border px-4 py-2">Department</th>
                <th className="border px-4 py-2">Joined On</th>
                <th className="border px-4 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.filter((emp)=>emp.role!=='admin').map((emp) => (
                <tr key={emp._id}>
                  <td className="border px-4 py-2">{emp?.firstName} {emp?.lastName}</td>
                  <td className="border px-4 py-2">{emp?.email}</td>
                  <td className="border px-4 py-2 capitalize">{emp?.role}</td>
                  <td className="border px-4 py-2">
                    {emp?.department || "N/A"}
                  </td>
                  <td className="border px-4 py-2">
                    {new Date(emp?.createdAt).toLocaleDateString()}
                  </td>
                  <td className="border px-4 py-2">
                    <button className="bg-blue-600 text-white px-3 py-1 rounded mr-2 hover:bg-blue-700">
                      View Profile
                    </button>
                    <button className="bg-green-600 text-white px-3 py-1 rounded mr-2 hover:bg-green-700">
                      Salary
                    </button>
                    <button className="bg-yellow-600 text-white px-3 py-1 rounded hover:bg-yellow-700">
                      Expenses
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Employees;
