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

// POST bulk assets
router.post('/bulk', auth, async (req, res) => {
    const assets = req.body;

    if (!Array.isArray(assets)) {
        return res.status(400).json({ message: 'Input must be an array of assets' });
    }

    const results = {
        success: 0,
        failed: 0,
        errors: []
    };

    const processedAssets = [];

    for (let i = 0; i < assets.length; i++) {
        const assetData = assets[i];

        // Basic validation for required fields
        if (!assetData.km_number || !assetData.description || !assetData.purchase_value) {
            results.failed++;
            results.errors.push({
                index: i,
                data: assetData,
                error: 'Missing required fields (KM Number, Description, or Purchase Value)'
            });
            continue;
        }

        try {
            // Check for duplicate KM Number
            const existingAsset = await Asset.findOne({ km_number: assetData.km_number });
            if (existingAsset) {
                results.failed++;
                results.errors.push({
                    index: i,
                    data: assetData,
                    error: `Asset with KM Number ${assetData.km_number} already exists`
                });
                continue;
            }

            const asset = new Asset(assetData);
            await asset.save();
            results.success++;
            processedAssets.push(asset);
        } catch (err) {
            results.failed++;
            results.errors.push({
                index: i,
                data: assetData,
                error: err.message
            });
        }
    }

    res.status(201).json({
        message: `Processed ${assets.length} assets`,
        results,
        assets: processedAssets
    });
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
