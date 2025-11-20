const express = require('express');
const router = express.Router();
const Condition = require('../models/Condition');

router.get('/', async (req, res) => {
    try {
        const conditions = await Condition.find().sort({ name: 1 });
        res.json(conditions);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/', async (req, res) => {
    const condition = new Condition(req.body);
    try {
        const newCondition = await condition.save();
        res.status(201).json(newCondition);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const updatedCondition = await Condition.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedCondition);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        await Condition.findByIdAndDelete(req.params.id);
        res.json({ message: 'Condition deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
