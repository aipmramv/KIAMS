const AssetHistory = require('../models/AssetHistory');

const logAssetHistory = async (assets, actionType, performedBy, description, metadata = {}) => {
    try {
        if (!assets || !Array.isArray(assets) || assets.length === 0) return;

        const historyEntries = assets.map(assetId => ({
            asset_id: assetId,
            action_type: actionType,
            performed_by: performedBy,
            description: description,
            metadata: metadata
        }));
        await AssetHistory.insertMany(historyEntries);
    } catch (error) {
        console.error('Error logging asset history:', error);
    }
};

module.exports = { logAssetHistory };
