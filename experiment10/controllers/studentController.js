/**
 * Create a new student record.
 */
const mongoose = require("mongoose");
const Student = require("../models/Student");

const createStudent = async (req, res, next) => {
  try {
    const { name, email, course } = req.body;

    if (!name || !email || !course) {
      return res.status(400).json({ success: false, error: "All fields are required" });
    }

    const student = await Student.create({ name, email, course });

    return res.status(201).json({ success: true, data: student });
  } catch (error) {
    if (error.name === "ValidationError" || error.code === 11000) {
      return res.status(400).json({ success: false, error: error.message });
    }
    next(error);
  }
};

/**
 * Get all student records.
 */
const getAllStudents = async (req, res, next) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });

    if (!students.length) {
      return res.status(404).json({ success: false, error: "No students found" });
    }

    return res.status(200).json({ success: true, data: students });
  } catch (error) {
    next(error);
  }
};

/**
 * Get a single student by ID.
 */
const getStudentById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: "Invalid ID format" });
    }

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({ success: false, error: "Student not found" });
    }

    return res.status(200).json({ success: true, data: student });
  } catch (error) {
    next(error);
  }
};

/**
 * Update a student record.
 */
const updateStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, course } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: "Invalid ID format" });
    }

    if (!name || !email || !course) {
      return res.status(400).json({ success: false, error: "All fields are required" });
    }

    const student = await Student.findByIdAndUpdate(
      id,
      { name, email, course },
      { new: true, runValidators: true }
    );

    if (!student) {
      return res.status(404).json({ success: false, error: "Student not found" });
    }

    return res.status(200).json({ success: true, data: student });
  } catch (error) {
    if (error.name === "ValidationError" || error.code === 11000) {
      return res.status(400).json({ success: false, error: error.message });
    }
    next(error);
  }
};

/**
 * Delete a student record.
 */
const deleteStudent = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: "Invalid ID format" });
    }

    const student = await Student.findByIdAndDelete(id);

    if (!student) {
      return res.status(404).json({ success: false, error: "Student not found" });
    }

    return res.status(200).json({ success: true, data: { message: "Record Deleted Successfully" } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};
