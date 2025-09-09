"use client"

import { useState, useEffect } from "react"
import { Users, FileText, Receipt, TrendingUp } from "lucide-react"
import axios from "axios"
import StatsCard from "../components/StatsCard"
import EmployeeList from "../components/EmployeeList"

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    activeEmployees: 0,
    totalAdmins: 0,
    inactiveEmployees: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardStats()
  }, [])

  const fetchDashboardStats = async () => {
    try {
      const response = await axios.get("/api/users/stats/dashboard")
      setStats(response.data)
    } catch (error) {
      console.error("Failed to fetch dashboard stats:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600">Overview of your payroll system</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard title="Total Employees" value={stats.totalEmployees} icon={Users} color="blue" />
        <StatsCard title="Active Employees" value={stats.activeEmployees} icon={TrendingUp} color="green" />
        <StatsCard title="Total Admins" value={stats.totalAdmins} icon={FileText} color="purple" />
        <StatsCard title="Inactive Employees" value={stats.inactiveEmployees} icon={Receipt} color="red" />
      </div>

      {/* Employee Management */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Employee Management</h2>
        </div>
        <EmployeeList />
      </div>
    </div>
  )
}

export default AdminDashboard
