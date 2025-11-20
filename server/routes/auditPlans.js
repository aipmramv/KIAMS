const express = require('express');
const router = express.Router();
const AuditPlan = require('../models/AuditPlan');

router.get('/', async (req, res) => {
    try {
        const auditPlans = await AuditPlan.find().sort({ name: 1 });
        res.json(auditPlans);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/', async (req, res) => {
    const auditPlan = new AuditPlan(req.body);
    try {
        const newAuditPlan = await auditPlan.save();
        res.status(201).json(newAuditPlan);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const updatedAuditPlan = await AuditPlan.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedAuditPlan);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        await AuditPlan.findByIdAndDelete(req.params.id);
        res.json({ message: 'Audit Plan deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
