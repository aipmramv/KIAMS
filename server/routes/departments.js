const express = require('express');
const router = express.Router();
const Department = require('../models/Department');
const { auth, admin } = require('../middleware/authMiddleware');

// Get all departments
router.get('/', auth, async (req, res) => {
    try {
        const departments = await Department.find().sort({ name: 1 });
        res.json(departments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create department
router.post('/', auth, admin, async (req, res) => {
    const department = new Department(req.body);
    try {
        const newDepartment = await department.save();
        res.status(201).json(newDepartment);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Update department
router.put('/:id', auth, admin, async (req, res) => {
    try {
        const updatedDepartment = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedDepartment);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete department
router.delete('/:id', auth, admin, async (req, res) => {
    try {
        await Department.findByIdAndDelete(req.params.id);
        res.json({ message: 'Department deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
