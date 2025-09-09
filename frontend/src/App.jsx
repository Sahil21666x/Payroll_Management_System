"use client"
import { Routes, Route, Navigate } from "react-router-dom"
import { useAuth } from "./contexts/AuthContext"
import Login from "./pages/Login"
import Register from "./pages/Register"
import AdminDashboard from "./pages/AdminDashboard"
import EmployeeDashboard from "./pages/EmployeeDashboard"
import Employees from "./pages/Employees"
import SalarySlips from "./pages/SalarySlips"
import Expenses from "./pages/Expenses"
import Reports from "./pages/Reports"
import Settings from "./pages/Settings"
import MySalary from "./pages/MySalary"
import MyExpenses from "./pages/MyExpenses"
import Profile from "./pages/Profile"
import Layout from "./components/Layout"

function App() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
      <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />

      {/* Protected routes */}
      <Route path="/" element={user ? <Layout /> : <Navigate to="/login" />}>
      <Route path="dashboard" element={user?.role === "admin" ? <AdminDashboard /> : <EmployeeDashboard />} />
      {user?.role === "admin" && (
        <>
          <Route path="employees" element={<Employees />} />
          <Route path="salary-slips" element={<SalarySlips />} />
          <Route path="expenses" element={<Expenses />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
        </>
      )}
      {user?.role !== "admin" && (
        <>
          <Route path="my-salary" element={<MySalary />} />
          <Route path="my-expenses" element={<MyExpenses />} />
          <Route path="profile" element={<Profile />} />
        </>
      )}
      <Route index element={<Navigate to="/dashboard" />} />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
    </Routes>
  )
}

export default App
