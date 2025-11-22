const express = require('express');
const router = express.Router();
const CheckInOut = require('../models/CheckInOut');
const { auth } = require('../middleware/authMiddleware');

router.get('/', auth, async (req, res) => {
    try {
        const transactions = await CheckInOut.find()
            .populate('asset_id', 'km_number description')
            .populate('user_id', 'name email')
            .populate('condition_at_checkout condition_at_return', 'name grade')
            .sort({ createdAt: -1 });
        res.json(transactions);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/', auth, async (req, res) => {
    const transaction = new CheckInOut(req.body);
    try {
        const newTransaction = await transaction.save();
        res.status(201).json(newTransaction);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.put('/:id', auth, async (req, res) => {
    try {
        const updatedTransaction = await CheckInOut.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedTransaction);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.delete('/:id', auth, async (req, res) => {
    try {
        await CheckInOut.findByIdAndDelete(req.params.id);
        res.json({ message: 'Check-In/Out transaction deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
