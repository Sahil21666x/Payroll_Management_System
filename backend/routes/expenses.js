import express from "express"
import { body, validationResult } from "express-validator"
import Expense from "../models/Expense.js"
import { auth, adminAuth } from "../middleware/auth.js"

const router = express.Router()

// Get expenses for current user
router.get("/my-expenses", auth, async (req, res) => {
  try {
    const { status, year, month, page = 1, limit = 10 } = req.query

    const query = { user: req.user._id }
    if (status && status !== "all") query.status = status
    if (year) query.year = Number.parseInt(year)
    if (month) query.month = Number.parseInt(month)
      console.log(query);
      

    const expenses = await Expense.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)

    const total = await Expense.countDocuments(query)

    res.json({
      expenses,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

// Get all expenses (Admin only)
router.get("/", auth, adminAuth, async (req, res) => {
  try {
    const { status, employee, year, month, page = 1, limit = 10 } = req.query

    const query = {}
    if (status && status !== "all") query.status = status
    if (employee) query.employee = employee
    if (year) query.year = Number.parseInt(year)
    if (month) query.month = Number.parseInt(month)

    const expenses = await Expense.find(query)
      .populate("employee", "profile.firstName profile.lastName profile.employeeId")
      .populate("approvedBy", "profile.firstName profile.lastName")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)

    const total = await Expense.countDocuments(query)

    res.json({
      expenses,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

// Submit expense
router.post(
  "/",
  auth,
  [
    body("amount").isNumeric({ min: 0 }),
    body("category").isIn(["travel", "food", "accommodation", "supplies", "other"]),
    body("description").trim().notEmpty(),
    body("month").isInt({ min: 1, max: 12 }),
    body("year").isInt({ min: 2000, max: 2099 }),
  body("receipt").optional({ checkFalsy: true }).isURL(),
  ],
  async (req, res) => {
    try {
      console.log(req.body);
      
      const errors = validationResult(req);
      console.log(errors);
      
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { amount, category, description, month, year, receipt } = req.body;

      const expense = new Expense({
        user: req.user._id,
        amount,
        category,
        description,
        month,
        year,
        receipt: receipt || "",
        status: "pending", // Default status as per schema
      });

      await expense.save();
      await expense.populate("user", "profile.firstName profile.lastName profile.employeeId");

      res.status(201).json(expense);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// Update expense status (Admin only)
router.put("/:id/status", auth, adminAuth, async (req, res) => {
  try {
    const { status, rejectionReason } = req.body

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" })
    }

    const updateData = {
      status,
      approvedBy: req.user._id,
      approvedAt: new Date(),
    }

    if (status === "rejected" && rejectionReason) {
      updateData.rejectionReason = rejectionReason
    }

    const expense = await Expense.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    })
      .populate("employee", "profile.firstName profile.lastName profile.employeeId")
      .populate("approvedBy", "profile.firstName profile.lastName")

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" })
    }

    res.json(expense)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

// Delete expense
router.delete("/:id", auth, async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id)

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" })
    }

    // Only allow deletion by the employee who created it or admin
    if (req.user.role !== "admin" && expense.employee.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Access denied" })
    }

    // Only allow deletion if status is pending
    if (expense.status !== "pending") {
      return res.status(400).json({ message: "Cannot delete processed expense" })
    }

    await Expense.findByIdAndDelete(req.params.id)
    res.json({ message: "Expense deleted successfully" })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

export default router
