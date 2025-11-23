const express = require('express');
const router = express.Router();
const AssetHistory = require('../models/AssetHistory');
const { auth } = require('../middleware/authMiddleware');

// GET history for a specific asset
router.get('/:assetId', auth, async (req, res) => {
    try {
        const history = await AssetHistory.find({ asset_id: req.params.assetId })
            .populate('performed_by', 'name email')
            .sort({ action_date: -1 });
        res.json(history);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Helper function to create history entry (exported for use in other routes)
const createHistoryEntry = async (assetId, actionType, description, performedBy, metadata = {}) => {
    try {
        const historyEntry = new AssetHistory({
            asset_id: assetId,
            action_type: actionType,
            description: description,
            performed_by: performedBy,
            metadata: metadata
        });
        await historyEntry.save();
        return historyEntry;
    } catch (err) {
        console.error('Error creating history entry:', err);
        throw err;
    }
};

module.exports = router;
module.exports.createHistoryEntry = createHistoryEntry;
