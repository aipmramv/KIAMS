const express = require('express');
const router = express.Router();
const AssetTransfer = require('../models/AssetTransfer');
const { auth } = require('../middleware/authMiddleware');

router.get('/', auth, async (req, res) => {
    try {
        const transfers = await AssetTransfer.find()
            .populate('asset_id', 'km_number description')
            .populate('from_location to_location', 'name')
            .populate('from_user to_user', 'name')
            .populate('from_department to_department', 'name')
            .populate('movement_type', 'name')
            .populate('reason_code', 'name')
            .populate('initiated_by approved_by', 'name')
            .sort({ createdAt: -1 });
        res.json(transfers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

const { generateTransactionId } = require('../utils/idGenerator');

const { logAssetHistory } = require('../utils/historyLogger');

router.post('/', auth, async (req, res) => {
    const transferData = {
        ...req.body,
        transfer_number: generateTransactionId('TRF')
    };
    const transfer = new AssetTransfer(transferData);
    try {
        const newTransfer = await transfer.save();

        // Log history
        await logAssetHistory(
            newTransfer.assets,
            'transferred',
            req.user._id,
            `Asset Transfer ${newTransfer.transfer_number} created`,
            {
                transaction_id: newTransfer.transfer_number,
                from_location: req.body.from_location,
                to_location: req.body.to_location
            }
        );

        res.status(201).json(newTransfer);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.put('/:id', auth, async (req, res) => {
    try {
        const updatedTransfer = await AssetTransfer.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedTransfer);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.delete('/:id', auth, async (req, res) => {
    try {
        await AssetTransfer.findByIdAndDelete(req.params.id);
        res.json({ message: 'Asset Transfer deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
