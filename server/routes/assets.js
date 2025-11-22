const express = require('express');
const router = express.Router();
const Asset = require('../models/Asset');
const { auth } = require('../middleware/authMiddleware');

// GET all assets
router.get('/', auth, async (req, res) => {
    try {
        const { search, department, location, classification, status } = req.query;

        let filter = {};

        if (search) {
            const searchRegex = new RegExp(search, 'i'); // Case-insensitive search
            filter.$or = [
                { description: searchRegex },
                { km_number: searchRegex },
                { asset_number: searchRegex },
                { serial_number: searchRegex }
            ];
        }

        if (department) filter.department = department;
        if (location) filter.location = location;
        if (classification) filter.classification = classification;
        if (status) filter.current_status = status;

        const assets = await Asset.find(filter)
            .populate('classification')
            .populate('grouping')
            .populate('location')
            .populate('department')
            .populate('asset_coordinator')
            .populate('current_status')
            .populate('usable_condition')
            .sort({ createdAt: -1 });
        res.json(assets);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET single asset
router.get('/:id', auth, async (req, res) => {
    try {
        const asset = await Asset.findById(req.params.id);
        if (!asset) return res.status(404).json({ message: 'Asset not found' });
        res.json(asset);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST new asset
router.post('/', auth, async (req, res) => {
    const asset = new Asset(req.body);
    try {
        const newAsset = await asset.save();
        res.status(201).json(newAsset);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// PUT update asset
router.put('/:id', auth, async (req, res) => {
    try {
        const updatedAsset = await Asset.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!updatedAsset) return res.status(404).json({ message: 'Asset not found' });
        res.json(updatedAsset);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE asset
router.delete('/:id', auth, async (req, res) => {
    try {
        const deletedAsset = await Asset.findByIdAndDelete(req.params.id);
        if (!deletedAsset) return res.status(404).json({ message: 'Asset not found' });
        res.json({ message: 'Asset deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
