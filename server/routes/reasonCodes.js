const express = require('express');
const router = express.Router();
const ReasonCode = require('../models/ReasonCode');
const { auth, admin } = require('../middleware/authMiddleware');

// Get all reason codes
router.get('/', auth, async (req, res) => {
    try {
        const reasonCodes = await ReasonCode.find().sort({ name: 1 });
        res.json(reasonCodes);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create reason code
router.post('/', auth, admin, async (req, res) => {
    const reasonCode = new ReasonCode(req.body);
    try {
        const newReasonCode = await reasonCode.save();
        res.status(201).json(newReasonCode);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Update reason code
router.put('/:id', auth, admin, async (req, res) => {
    try {
        const updatedReasonCode = await ReasonCode.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedReasonCode);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete reason code
router.delete('/:id', auth, admin, async (req, res) => {
    try {
        await ReasonCode.findByIdAndDelete(req.params.id);
        res.json({ message: 'Reason Code deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
