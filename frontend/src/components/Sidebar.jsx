"use client"
import { NavLink } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"
import { LayoutDashboard, Users, FileText, Receipt, BarChart3, Settings } from "lucide-react"

const Sidebar = () => {
  const { user } = useAuth()

  const adminNavItems = [
    { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { to: "/employees", icon: Users, label: "Employees" },
    { to: "/salary-slips", icon: FileText, label: "Salary Slips" },
    { to: "/expenses", icon: Receipt, label: "Expenses" },
    { to: "/reports", icon: BarChart3, label: "Reports" },
    { to: "/settings", icon: Settings, label: "Settings" },
  ]

  const employeeNavItems = [
    { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { to: "/my-salary", icon: FileText, label: "My Salary" },
    { to: "/my-expenses", icon: Receipt, label: "My Expenses" },
    { to: "/profile", icon: Settings, label: "Profile" },
  ]

  const navItems = user?.role === "admin" ? adminNavItems : employeeNavItems

  return (
    <aside className="w-64 bg-white shadow-sm border-r border-gray-200 min-h-screen">
      <nav className="p-4 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary-50 text-primary-700 border-r-2 border-primary-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`
            }
          >
            <item.icon className="h-5 w-5" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar
