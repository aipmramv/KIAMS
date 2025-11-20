const express = require('express');
const router = express.Router();
const Classification = require('../models/Classification');

// Get all classifications
router.get('/', async (req, res) => {
    try {
        const classifications = await Classification.find().sort({ name: 1 });
        res.json(classifications);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create classification
router.post('/', async (req, res) => {
    const classification = new Classification(req.body);
    try {
        const newClassification = await classification.save();
        res.status(201).json(newClassification);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Update classification
router.put('/:id', async (req, res) => {
    try {
        const updatedClassification = await Classification.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedClassification);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete classification
router.delete('/:id', async (req, res) => {
    try {
        await Classification.findByIdAndDelete(req.params.id);
        res.json({ message: 'Classification deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
