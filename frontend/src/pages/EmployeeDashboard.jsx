"use client"

import { useState, useEffect } from "react"
import { api } from "../api"
import { useAuth } from "../contexts/AuthContext"
import { FileText, Receipt, DollarSign, Clock } from "lucide-react"
import StatsCard from "../components/StatsCard"

const EmployeeDashboard = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    totalSalarySlips: 0,
    pendingExpenses: 0,
    approvedExpenses: 0,
    currentMonthSalary: 0,
  })
  const [salarySlips, setSalarySlips] = useState([])
  const [expenses, setExpenses] = useState([])

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) return
    // Fetch salary slips
    api.getSalarySlips(token)
      .then((data) => {
        setSalarySlips(data)
        setStats((prev) => ({
          ...prev,
          totalSalarySlips: data.length,
          currentMonthSalary: data[0]?.netSalary || 0,
        }))
      })
      .catch(() => {})
    // Fetch expenses
    api.getExpenses(token)
      .then((data) => {
        setExpenses(data.expenses)
        setStats((prev) => ({
          ...prev,
          pendingExpenses: data.expenses.filter((e) => e.status === "pending").length,
          approvedExpenses: data.expenses.filter((e) => e.status === "approved").length,
        }))
      })
      .catch(() => {})
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.firstName}!</h1>
        <p className="text-gray-600">Here's your payroll overview</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard title="Salary Slips" value={stats.totalSalarySlips} icon={FileText} color="blue" />
        <StatsCard title="Pending Expenses" value={stats.pendingExpenses} icon={Clock} color="yellow" />
        <StatsCard title="Approved Expenses" value={stats.approvedExpenses} icon={Receipt} color="green" />
        <StatsCard
          title="Current Salary"
          value={`$${stats.currentMonthSalary.toLocaleString()}`}
          icon={DollarSign}
          color="purple"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Salary Slips</h3>
          {salarySlips.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No salary slips available yet</p>
            </div>
          ) : (
            <ul>
              {salarySlips.slice(0, 3).map((slip) => (
                <li key={slip._id} className="mb-2">
                  {slip.month}/{slip.year}: ${slip.netSalary}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Expenses</h3>
          {expenses.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Receipt className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No expenses submitted yet</p>
            </div>
          ) : (
            <ul>
              {expenses.slice(0, 3).map((exp) => (
                <li key={exp._id} className="mb-2">
                  {exp.category}: ${exp.amount} ({exp.status})
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

export default EmployeeDashboard
