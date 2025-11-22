const express = require('express');
const router = express.Router();
const Location = require('../models/Location');
const { auth, admin } = require('../middleware/authMiddleware');

// Get all locations
router.get('/', auth, async (req, res) => {
    try {
        const locations = await Location.find().populate('parent_location_id', 'name').sort({ name: 1 });
        res.json(locations);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create location
router.post('/', auth, admin, async (req, res) => {
    const location = new Location(req.body);
    try {
        const newLocation = await location.save();
        res.status(201).json(newLocation);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Update location
router.put('/:id', auth, admin, async (req, res) => {
    try {
        const updatedLocation = await Location.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedLocation);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete location
router.delete('/:id', auth, admin, async (req, res) => {
    try {
        await Location.findByIdAndDelete(req.params.id);
        res.json({ message: 'Location deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
