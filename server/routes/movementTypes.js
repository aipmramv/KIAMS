const express = require('express');
const router = express.Router();
const MovementType = require('../models/MovementType');
const { auth, admin } = require('../middleware/authMiddleware');

// Get all movement types
router.get('/', auth, async (req, res) => {
    try {
        const movementTypes = await MovementType.find().sort({ name: 1 });
        res.json(movementTypes);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create movement type
router.post('/', auth, admin, async (req, res) => {
    const movementType = new MovementType(req.body);
    try {
        const newMovementType = await movementType.save();
        res.status(201).json(newMovementType);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Update movement type
router.put('/:id', auth, admin, async (req, res) => {
    try {
        const updatedMovementType = await MovementType.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedMovementType);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete movement type
router.delete('/:id', auth, admin, async (req, res) => {
    try {
        await MovementType.findByIdAndDelete(req.params.id);
        res.json({ message: 'Movement Type deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
