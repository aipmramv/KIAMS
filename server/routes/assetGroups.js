const express = require('express');
const router = express.Router();
const AssetGroup = require('../models/AssetGroup');

// Get all asset groups
router.get('/', async (req, res) => {
    try {
        const assetGroups = await AssetGroup.find().populate('classification_id', 'name').sort({ name: 1 });
        res.json(assetGroups);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create asset group
router.post('/', async (req, res) => {
    const assetGroup = new AssetGroup(req.body);
    try {
        const newAssetGroup = await assetGroup.save();
        res.status(201).json(newAssetGroup);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Update asset group
router.put('/:id', async (req, res) => {
    try {
        const updatedAssetGroup = await AssetGroup.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedAssetGroup);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete asset group
router.delete('/:id', async (req, res) => {
    try {
        await AssetGroup.findByIdAndDelete(req.params.id);
        res.json({ message: 'Asset Group deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
