import express from "express"
import { body, validationResult } from "express-validator"
import User from "../models/User.js"
import { auth, adminAuth } from "../middleware/auth.js"

const router = express.Router()

// Get all employees (Admin only)
router.get("/", auth, adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "", role = "" } = req.query

    const query = {}
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { employeeId: { $regex: search, $options: "i" } },
      ]
    }
    if (role) {
      query.role = role
    }

    const users = await User.find(query)
      .select("-password")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)

    const total = await User.countDocuments(query)

    res.json({
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    })
  } catch (error) {
    console.error("Get users error:", error)
    res.status(500).json({ message: "Server error fetching users" })
  }
})

// Get single user by ID (Admin only)
router.get("/:id", auth, adminAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password")
    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }
    res.json({ user })
  } catch (error) {
    console.error("Get user error:", error)
    res.status(500).json({ message: "Server error fetching user" })
  }
})

// Create new employee (Admin only)
router.post(
  "/",
  auth, adminAuth,
  [
    body("name").trim().isLength({ min: 2 }).withMessage("Name must be at least 2 characters"),
    body("email").isEmail().normalizeEmail().withMessage("Valid email required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
    body("role").optional().isIn(["admin", "employee"]).withMessage("Invalid role"),
    body("department").optional().trim(),
    body("position").optional().trim(),
    body("basicSalary").optional().isNumeric().withMessage("Basic salary must be a number"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const { name, email, password, role = "employee", department, position, basicSalary } = req.body

      // Check if user already exists
      const existingUser = await User.findOne({ email })
      if (existingUser) {
        return res.status(400).json({ message: "User already exists with this email" })
      }

      // Generate employee ID
      const employeeId = `EMP${Date.now().toString().slice(-6)}`

      // Create new user
      const user = new User({
        name,
        email,
        password,
        role,
        employeeId,
        department: department || "",
        position: position || "",
        basicSalary: basicSalary || 0,
      })

      await user.save()

      // Return user without password
      const userResponse = await User.findById(user._id).select("-password")

      res.status(201).json({
        message: "Employee created successfully",
        user: userResponse,
      })
    } catch (error) {
      console.error("Create user error:", error)
      res.status(500).json({ message: "Server error creating user" })
    }
  },
)

// Update user (Admin only)
router.put(
  "/:id",
auth, adminAuth,
  [
    body("name").optional().trim().isLength({ min: 2 }).withMessage("Name must be at least 2 characters"),
    body("email").optional().isEmail().normalizeEmail().withMessage("Valid email required"),
    body("role").optional().isIn(["admin", "employee"]).withMessage("Invalid role"),
    body("department").optional().trim(),
    body("position").optional().trim(),
    body("basicSalary").optional().isNumeric().withMessage("Basic salary must be a number"),
    body("isActive").optional().isBoolean().withMessage("isActive must be boolean"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const { id } = req.params
      const updateData = req.body

      // Remove password from update data if present
      delete updateData.password

      const user = await User.findByIdAndUpdate(id, updateData, { new: true, runValidators: true }).select("-password")

      if (!user) {
        return res.status(404).json({ message: "User not found" })
      }

      res.json({
        message: "User updated successfully",
        user,
      })
    } catch (error) {
      console.error("Update user error:", error)
      res.status(500).json({ message: "Server error updating user" })
    }
  },
)

// Delete user (Admin only)
router.delete("/:id", auth,adminAuth, async (req, res) => {
  try {
    const { id } = req.params

    // Prevent admin from deleting themselves
    if (id === req.user._id.toString()) {
      return res.status(400).json({ message: "Cannot delete your own account" })
    }

    const user = await User.findByIdAndDelete(id)
    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    res.json({ message: "User deleted successfully" })
  } catch (error) {
    console.error("Delete user error:", error)
    res.status(500).json({ message: "Server error deleting user" })
  }
})

// Get dashboard stats (Admin only)
router.get("/stats/dashboard", auth , adminAuth ,async (req, res) => {
  try {
    const totalEmployees = await User.countDocuments({ role: "employee" })
    const activeEmployees = await User.countDocuments({ role: "employee", isActive: true })
    const totalAdmins = await User.countDocuments({ role: "admin" })

    res.json({
      totalEmployees,
      activeEmployees,
      totalAdmins,
      inactiveEmployees: totalEmployees - activeEmployees,
    })
  } catch (error) {
    console.error("Dashboard stats error:", error)
    res.status(500).json({ message: "Server error fetching dashboard stats" })
  }
})

export default router
