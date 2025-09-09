import express from "express"
import { body, validationResult } from "express-validator"
import SalarySlip from "../models/SalarySlip.js"
import User from "../models/User.js"
import { auth, adminAuth } from "../middleware/auth.js"
const router = express.Router()

// Get salary slips for current user
router.get("/my-slips", auth, async (req, res) => {
  try {
    const { year, month } = req.query

    const query = { employee: req.user._id }
    if (year) query.year = Number.parseInt(year)
    if (month) query.month = Number.parseInt(month)

    const salarySlips = await SalarySlip.find(query)
      .populate("employee", "profile.firstName profile.lastName profile.employeeId")
      .sort({ year: -1, month: -1 })

    res.json(salarySlips)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

// Get all salary slips (Admin only)
router.get("/", adminAuth, async (req, res) => {
  try {
    const { year, month, employee, page = 1, limit = 10 } = req.query

    const query = {}
    if (year) query.year = Number.parseInt(year)
    if (month) query.month = Number.parseInt(month)
    if (employee) query.employee = employee

    const salarySlips = await SalarySlip.find(query)
      .populate("employee", "profile.firstName profile.lastName profile.employeeId")
      .populate("generatedBy", "profile.firstName profile.lastName")
      .sort({ year: -1, month: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)

    const total = await SalarySlip.countDocuments(query)

    res.json({
      salarySlips,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

// Generate salary slip (Admin only)
router.post(
  "/generate",
  adminAuth,
  [body("employeeId").notEmpty(), body("month").isInt({ min: 1, max: 12 }), body("year").isInt({ min: 2020 })],
  async (req, res) => {
    try {
      const validationErrors = validationResult(req)
      if (!validationErrors.isEmpty()) {
        return res.status(400).json({ errors: validationErrors.array() })
      }

      const { employeeId, month, year } = req.body

      // Find employee
      const employee = await User.findById(employeeId)
      if (!employee || employee.role !== "employee") {
        return res.status(404).json({ message: "Employee not found" })
      }

      // Check if salary slip already exists
      const existingSlip = await SalarySlip.findOne({
        employee: employeeId,
        month,
        year,
      })

      if (existingSlip) {
        return res.status(400).json({ message: "Salary slip already exists for this month" })
      }

      // Create salary slip
      const salarySlip = new SalarySlip({
        employee: employeeId,
        month,
        year,
        basicSalary: employee.salary.basicSalary,
        allowances: employee.salary.allowances,
        deductions: employee.salary.deductions,
        generatedBy: req.user._id,
        status: "generated",
      })

      await salarySlip.save()
      await salarySlip.populate("employee", "profile.firstName profile.lastName profile.employeeId")

      res.status(201).json(salarySlip)
    } catch (error) {
      console.error(error)
      res.status(500).json({ message: "Server error" })
    }
  },
)

// Generate salary slips for all employees (Admin only)
router.post(
  "/generate-all",
  adminAuth,
  [body("month").isInt({ min: 1, max: 12 }), body("year").isInt({ min: 2020 })],
  async (req, res) => {
    try {
      const validationErrors = validationResult(req)
      if (!validationErrors.isEmpty()) {
        return res.status(400).json({ errors: validationErrors.array() })
      }

      const { month, year } = req.body

      // Get all active employees
      const employees = await User.find({ role: "employee", isActive: true })

      const results = []
      const errorDetails = []

      for (const employee of employees) {
        try {
          // Check if salary slip already exists
          const existingSlip = await SalarySlip.findOne({
            employee: employee._id,
            month,
            year,
          })

          if (existingSlip) {
            errorDetails.push({
              employee: `${employee.profile.firstName} ${employee.profile.lastName}`,
              error: "Salary slip already exists",
            })
            continue
          }

          // Create salary slip
          const salarySlip = new SalarySlip({
            employee: employee._id,
            month,
            year,
            basicSalary: employee.salary.basicSalary,
            allowances: employee.salary.allowances,
            deductions: employee.salary.deductions,
            generatedBy: req.user._id,
            status: "generated",
          })

          await salarySlip.save()
          results.push(salarySlip)
        } catch (error) {
          errorDetails.push({
            employee: `${employee.profile.firstName} ${employee.profile.lastName}`,
            error: error.message,
          })
        }
      }

      res.json({
        message: `Generated ${results.length} salary slips`,
        generated: results.length,
        errors: errorDetails.length,
        errorDetails,
      })
    } catch (error) {
      console.error(error)
      res.status(500).json({ message: "Server error" })
    }
  },
)

export default router
