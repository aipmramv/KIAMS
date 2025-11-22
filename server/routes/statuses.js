const express = require('express');
const router = express.Router();
const Status = require('../models/Status');
const { auth, admin } = require('../middleware/authMiddleware');

// Get all statuses
router.get('/', auth, async (req, res) => {
    try {
        const statuses = await Status.find().sort({ name: 1 });
        res.json(statuses);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create status
router.post('/', auth, admin, async (req, res) => {
    const status = new Status(req.body);
    try {
        const newStatus = await status.save();
        res.status(201).json(newStatus);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Update status
router.put('/:id', auth, admin, async (req, res) => {
    try {
        const updatedStatus = await Status.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedStatus);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete status
router.delete('/:id', auth, admin, async (req, res) => {
    try {
        await Status.findByIdAndDelete(req.params.id);
        res.json({ message: 'Status deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
