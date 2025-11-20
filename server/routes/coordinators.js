const express = require('express');
const router = express.Router();
const Coordinator = require('../models/Coordinator');

// Get all coordinators
router.get('/', async (req, res) => {
    try {
        const coordinators = await Coordinator.find().populate('department_id', 'name').sort({ name: 1 });
        res.json(coordinators);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create coordinator
router.post('/', async (req, res) => {
    const coordinator = new Coordinator(req.body);
    try {
        const newCoordinator = await coordinator.save();
        res.status(201).json(newCoordinator);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Update coordinator
router.put('/:id', async (req, res) => {
    try {
        const updatedCoordinator = await Coordinator.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedCoordinator);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete coordinator
router.delete('/:id', async (req, res) => {
    try {
        await Coordinator.findByIdAndDelete(req.params.id);
        res.json({ message: 'Coordinator deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
