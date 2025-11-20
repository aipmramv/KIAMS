const express = require('express');
const router = express.Router();
const AssetRequest = require('../models/AssetRequest');

router.get('/', async (req, res) => {
    try {
        const requests = await AssetRequest.find()
            .populate('asset_id', 'km_number description')
            .populate('requested_by', 'name email')
            .populate('approved_by', 'name')
            .sort({ createdAt: -1 });
        res.json(requests);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/', async (req, res) => {
    const request = new AssetRequest(req.body);
    try {
        const newRequest = await request.save();
        res.status(201).json(newRequest);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const updatedRequest = await AssetRequest.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedRequest);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        await AssetRequest.findByIdAndDelete(req.params.id);
        res.json({ message: 'Asset Request deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
