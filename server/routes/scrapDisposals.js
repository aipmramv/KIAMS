const express = require('express');
const router = express.Router();
const ScrapDisposal = require('../models/ScrapDisposal');
const { auth } = require('../middleware/authMiddleware');

router.get('/', auth, async (req, res) => {
    try {
        const disposals = await ScrapDisposal.find()
            .populate('asset_id', 'km_number description purchase_value')
            .populate('reason_code', 'name')
            .populate('initiated_by approved_by', 'name')
            .sort({ createdAt: -1 });
        res.json(disposals);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

const { generateTransactionId } = require('../utils/idGenerator');

const { logAssetHistory } = require('../utils/historyLogger');

router.post('/', auth, async (req, res) => {
    const disposalData = {
        ...req.body,
        disposal_number: generateTransactionId('DSP')
    };
    const disposal = new ScrapDisposal(disposalData);
    try {
        const newDisposal = await disposal.save();

        // Log history
        await logAssetHistory(
            newDisposal.assets,
            'disposed',
            req.user._id,
            `Scrap Disposal ${newDisposal.disposal_number} created`,
            { transaction_id: newDisposal.disposal_number }
        );

        res.status(201).json(newDisposal);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.put('/:id', auth, async (req, res) => {
    try {
        const updatedDisposal = await ScrapDisposal.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedDisposal);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.delete('/:id', auth, async (req, res) => {
    try {
        await ScrapDisposal.findByIdAndDelete(req.params.id);
        res.json({ message: 'Scrap Disposal deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
