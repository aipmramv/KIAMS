const express = require('express');
const router = express.Router();
const Verification = require('../models/Verification');
const { auth } = require('../middleware/authMiddleware');

router.get('/', auth, async (req, res) => {
    try {
        const verifications = await Verification.find()
            .populate('audit_plan_id', 'name code')
            .populate('asset_id', 'km_number description')
            .populate('verified_by', 'name')
            .populate('location_verified', 'name')
            .populate('condition_verified', 'name grade')
            .sort({ createdAt: -1 });
        res.json(verifications);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

const { generateTransactionId } = require('../utils/idGenerator');

router.post('/', auth, async (req, res) => {
    const verificationData = {
        ...req.body,
        verification_number: generateTransactionId('VER')
    };
    const verification = new Verification(verificationData);
    try {
        const newVerification = await verification.save();
        res.status(201).json(newVerification);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.put('/:id', auth, async (req, res) => {
    try {
        const updatedVerification = await Verification.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedVerification);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.delete('/:id', auth, async (req, res) => {
    try {
        await Verification.findByIdAndDelete(req.params.id);
        res.json({ message: 'Verification deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
