import express from "express"
const { body, validationResult } = require("express-validator")
import User from "../models/User.js"
import { auth, adminAuth } from "../middleware/auth.js"

const router = express.Router()

// Get all employees (Admin only)
router.get("/", adminAuth, async (req, res) => {
  try {
    const { search, department, page = 1, limit = 10 } = req.query

    const query = { role: "employee" }

    // Add search functionality
    if (search) {
      query.$or = [
        { "profile.firstName": { $regex: search, $options: "i" } },
        { "profile.lastName": { $regex: search, $options: "i" } },
        { "profile.employeeId": { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ]
    }

    // Add department filter
    if (department && department !== "all") {
      query["profile.department"] = department
    }

    const employees = await User.find(query)
      .select("-password")
      .sort({ "profile.firstName": 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)

    const total = await User.countDocuments(query)

    res.json({
      employees,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

// Get single employee
router.get("/:id", auth, async (req, res) => {
  try {
    const employee = await User.findById(req.params.id).select("-password")

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" })
    }

    // Employees can only view their own data, admins can view any
    if (req.user.role !== "admin" && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ message: "Access denied" })
    }

    res.json(employee)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

// Update employee profile
router.put("/:id", auth, async (req, res) => {
  try {
    const { profile, salary } = req.body

    // Employees can only update their own profile, admins can update any
    if (req.user.role !== "admin" && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ message: "Access denied" })
    }

    const updateData = {}
    if (profile) updateData.profile = profile
    if (salary && req.user.role === "admin") updateData.salary = salary

    const employee = await User.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).select("-password")

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" })
    }

    res.json(employee)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

// Delete employee (Admin only)
router.delete("/:id", adminAuth, async (req, res) => {
  try {
    const employee = await User.findByIdAndDelete(req.params.id)

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" })
    }

    res.json({ message: "Employee deleted successfully" })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

export default router
