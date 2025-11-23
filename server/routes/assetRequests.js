const express = require('express');
const router = express.Router();
const AssetRequest = require('../models/AssetRequest');
const Asset = require('../models/Asset');
const Status = require('../models/Status');
const User = require('../models/User');
const { auth } = require('../middleware/authMiddleware');

router.get('/', auth, async (req, res) => {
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

const { logAssetHistory } = require('../utils/historyLogger');

router.post('/', auth, async (req, res) => {
    const request = new AssetRequest(req.body);
    try {
        const newRequest = await request.save();

        // Log history
        await logAssetHistory(
            newRequest.assets,
            'requested',
            req.user._id,
            `Asset Request ${newRequest.request_number} created`,
            { transaction_id: newRequest.request_number }
        );

        res.status(201).json(newRequest);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.put('/:id', auth, async (req, res) => {
    try {
        const { status } = req.body;
        const request = await AssetRequest.findById(req.params.id);

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        // If status is changing to Approved and asset_id exists
        if (status === 'Approved' && request.status !== 'Approved' && request.asset_id) {
            // Find 'In Use' status ID
            const inUseStatus = await Status.findOne({ name: 'In Use' });

            if (inUseStatus) {
                const user = await User.findById(request.requested_by);
                const userName = user ? user.name : 'Unknown';

                await Asset.findByIdAndUpdate(request.asset_id, {
                    current_status: inUseStatus._id,
                    current_user: userName, // Assign to requester name
                    custodian: userName // Assuming requester becomes custodian
                });
            }
        }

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
