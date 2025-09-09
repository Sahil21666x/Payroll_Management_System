import express from "express"
import User from "../models/User"
import SalarySlip from "../models/SalarySlip"
import Expense from "../models/Expense"
import { auth, adminAuth } from "../middleware/auth"

const router = express.Router()

// Get employee analytics
router.get("/employee", auth, async (req, res) => {
  try {
    const currentYear = new Date().getFullYear()

    // Get salary history for current year
    const salarySlips = await SalarySlip.find({
      employee: req.user._id,
      year: currentYear,
    }).sort({ month: 1 })

    // Get expense data for current year
    const expenses = await Expense.find({
      employee: req.user._id,
      year: currentYear,
    })

    // Calculate monthly salary trends
    const salaryTrends = Array.from({ length: 12 }, (_, i) => {
      const month = i + 1
      const slip = salarySlips.find((s) => s.month === month)
      return {
        month: new Date(currentYear, i).toLocaleString("default", { month: "short" }),
        netSalary: slip ? slip.netSalary : 0,
        grossSalary: slip ? slip.grossSalary : 0,
      }
    })

    // Calculate monthly expenses
    const monthlyExpenses = Array.from({ length: 12 }, (_, i) => {
      const month = i + 1
      const monthExpenses = expenses.filter((e) => e.month === month && e.status === "approved")
      const total = monthExpenses.reduce((sum, e) => sum + e.amount, 0)
      return {
        month: new Date(currentYear, i).toLocaleString("default", { month: "short" }),
        expenses: total,
        salary: salaryTrends[i].netSalary,
      }
    })

    // Calculate summary statistics
    const totalApprovedExpenses = expenses.filter((e) => e.status === "approved").reduce((sum, e) => sum + e.amount, 0)

    const averageMonthlySalary =
      salarySlips.length > 0 ? salarySlips.reduce((sum, s) => sum + s.netSalary, 0) / salarySlips.length : 0

    const savingsRate =
      averageMonthlySalary > 0 ? ((averageMonthlySalary - totalApprovedExpenses / 12) / averageMonthlySalary) * 100 : 0

    res.json({
      salaryTrends,
      monthlyExpenses,
      summary: {
        averageMonthlySalary: Math.round(averageMonthlySalary),
        totalApprovedExpenses: Math.round(totalApprovedExpenses),
        savingsRate: Math.round(savingsRate),
        totalSalarySlips: salarySlips.length,
      },
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

// Get admin analytics
router.get("/admin", adminAuth, async (req, res) => {
  try {
    const currentYear = new Date().getFullYear()

    // Get all employees
    const totalEmployees = await User.countDocuments({ role: "employee", isActive: true })

    // Get department distribution
    const departmentStats = await User.aggregate([
      { $match: { role: "employee", isActive: true } },
      { $group: { _id: "$profile.department", count: { $sum: 1 } } },
      { $project: { department: "$_id", count: 1, _id: 0 } },
    ])

    // Get salary slips for current year
    const salarySlips = await SalarySlip.find({ year: currentYear })

    // Get expenses for current year
    const expenses = await Expense.find({ year: currentYear })

    // Calculate monthly payroll vs expenses
    const monthlyData = Array.from({ length: 12 }, (_, i) => {
      const month = i + 1
      const monthSalarySlips = salarySlips.filter((s) => s.month === month)
      const monthExpenses = expenses.filter((e) => e.month === month && e.status === "approved")

      const totalPayroll = monthSalarySlips.reduce((sum, s) => sum + s.netSalary, 0)
      const totalExpenses = monthExpenses.reduce((sum, e) => sum + e.amount, 0)

      return {
        month: new Date(currentYear, i).toLocaleString("default", { month: "short" }),
        payroll: totalPayroll,
        expenses: totalExpenses,
      }
    })

    // Calculate expense status distribution
    const expenseStats = await Expense.aggregate([
      { $match: { year: currentYear } },
      { $group: { _id: "$status", count: { $sum: 1 }, total: { $sum: "$amount" } } },
      { $project: { status: "$_id", count: 1, total: 1, _id: 0 } },
    ])

    // Calculate summary statistics
    const totalPayroll = salarySlips.reduce((sum, s) => sum + s.netSalary, 0)
    const totalExpenses = expenses.filter((e) => e.status === "approved").reduce((sum, e) => sum + e.amount, 0)
    const averageSalary = totalEmployees > 0 ? totalPayroll / totalEmployees : 0
    const expenseApprovalRate =
      expenses.length > 0 ? (expenses.filter((e) => e.status === "approved").length / expenses.length) * 100 : 0

    res.json({
      monthlyData,
      departmentStats,
      expenseStats,
      summary: {
        totalEmployees,
        averageSalary: Math.round(averageSalary),
        totalPayroll: Math.round(totalPayroll),
        totalExpenses: Math.round(totalExpenses),
        expenseApprovalRate: Math.round(expenseApprovalRate),
        pendingExpenses: expenses.filter((e) => e.status === "pending").length,
      },
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

module.exports = router
