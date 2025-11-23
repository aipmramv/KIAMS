const express = require('express');
const router = express.Router();
const Asset = require('../models/Asset');
const { auth } = require('../middleware/authMiddleware');
const { createHistoryEntry } = require('./assetHistory');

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

const upload = require('../middleware/uploadMiddleware');

// ... existing code ...

const cpUpload = upload.fields([
    { name: 'invoice', maxCount: 1 },
    { name: 'warranty_certificate', maxCount: 1 },
    { name: 'calibration_certificate', maxCount: 1 },
    { name: 'asset_photo', maxCount: 1 }
]);

// POST new asset
router.post('/', auth, cpUpload, async (req, res) => {
    const assetData = req.body;

    // Clean up empty strings to prevent validation errors
    Object.keys(assetData).forEach(key => {
        if (assetData[key] === '' || assetData[key] === 'undefined' || assetData[key] === 'null') {
            delete assetData[key];
        }
    });

    if (req.files) {
        if (req.files.invoice) assetData.invoice_url = req.files.invoice[0].path.replace(/\\/g, '/').replace('server/', '');
        if (req.files.warranty_certificate) assetData.warranty_certificate_url = req.files.warranty_certificate[0].path.replace(/\\/g, '/').replace('server/', '');
        if (req.files.calibration_certificate) assetData.calibration_certificate_url = req.files.calibration_certificate[0].path.replace(/\\/g, '/').replace('server/', '');
        if (req.files.asset_photo) assetData.asset_photo_url = req.files.asset_photo[0].path.replace(/\\/g, '/').replace('server/', '');
    }

    const asset = new Asset(assetData);
    try {
        const newAsset = await asset.save();

        // Create history entry (non-blocking)
        try {
            await createHistoryEntry(
                newAsset._id,
                'created',
                `Asset ${newAsset.km_number} created`,
                req.user?.id || req.user?._id
            );
        } catch (historyErr) {
            console.error('Error creating history entry:', historyErr);
            // Don't fail asset creation if history fails
        }

        res.status(201).json(newAsset);
    } catch (err) {
        console.error('Asset creation error:', err);
        console.error('Asset data received:', JSON.stringify(assetData, null, 2));
        res.status(400).json({ message: err.message });
    }
});

// PUT update asset
router.put('/:id', auth, cpUpload, async (req, res) => {
    const assetData = req.body;

    // Clean up empty strings to prevent validation errors
    Object.keys(assetData).forEach(key => {
        if (assetData[key] === '' || assetData[key] === 'undefined' || assetData[key] === 'null') {
            delete assetData[key];
        }
    });

    if (req.files) {
        if (req.files.invoice) assetData.invoice_url = req.files.invoice[0].path.replace(/\\/g, '/').replace('server/', '');
        if (req.files.warranty_certificate) assetData.warranty_certificate_url = req.files.warranty_certificate[0].path.replace(/\\/g, '/').replace('server/', '');
        if (req.files.calibration_certificate) assetData.calibration_certificate_url = req.files.calibration_certificate[0].path.replace(/\\/g, '/').replace('server/', '');
        if (req.files.asset_photo) assetData.asset_photo_url = req.files.asset_photo[0].path.replace(/\\/g, '/').replace('server/', '');
    }

    try {
        const oldAsset = await Asset.findById(req.params.id);
        const updatedAsset = await Asset.findByIdAndUpdate(req.params.id, assetData, { new: true });
        if (!updatedAsset) return res.status(404).json({ message: 'Asset not found' });

        // Create history entry for update (non-blocking)
        const changes = [];
        if (oldAsset && oldAsset.department?.toString() !== updatedAsset.department?.toString()) {
            changes.push('department');
        }
        if (oldAsset && oldAsset.location?.toString() !== updatedAsset.location?.toString()) {
            changes.push('location');
        }
        if (oldAsset && oldAsset.current_status?.toString() !== updatedAsset.current_status?.toString()) {
            changes.push('status');
        }

        if (changes.length > 0) {
            try {
                await createHistoryEntry(
                    updatedAsset._id,
                    'updated',
                    `Asset ${updatedAsset.km_number} updated (${changes.join(', ')})`,
                    req.user?.id || req.user?._id,
                    { changes }
                );
            } catch (historyErr) {
                console.error('Error creating history entry:', historyErr);
                // Don't fail asset update if history fails
            }
        }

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
