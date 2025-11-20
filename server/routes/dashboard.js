const express = require('express');
const router = express.Router();
const Asset = require('../models/Asset');
const AssetRequest = require('../models/AssetRequest');
const AssetTransfer = require('../models/AssetTransfer');
const CheckInOut = require('../models/CheckInOut');
const Verification = require('../models/Verification');

// Get dashboard statistics
router.get('/stats', async (req, res) => {
    try {
        // Asset statistics
        const totalAssets = await Asset.countDocuments();
        const assetsByStatus = await Asset.aggregate([
            { $group: { _id: '$current_status', count: { $sum: 1 } } }
        ]);

        // Calculate total value
        const valueAgg = await Asset.aggregate([
            { $group: { _id: null, totalValue: { $sum: { $toDouble: '$purchase_value' } } } }
        ]);
        const totalValue = valueAgg.length > 0 ? valueAgg[0].totalValue : 0;

        // Recent transactions
        const recentRequests = await AssetRequest.countDocuments({
            createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
        });

        const recentTransfers = await AssetTransfer.countDocuments({
            createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
        });

        // Pending items
        const pendingRequests = await AssetRequest.countDocuments({ status: 'Pending' });
        const pendingTransfers = await AssetTransfer.countDocuments({ status: 'Pending' });
        const checkedOutAssets = await CheckInOut.countDocuments({ status: 'Checked Out' });
        const overdueAssets = await CheckInOut.countDocuments({ status: 'Overdue' });

        // Assets by classification
        const assetsByClassification = await Asset.aggregate([
            {
                $lookup: {
                    from: 'classifications',
                    localField: 'classification',
                    foreignField: '_id',
                    as: 'classificationData'
                }
            },
            { $unwind: { path: '$classificationData', preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: '$classificationData.name',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);

        // Assets by location
        const assetsByLocation = await Asset.aggregate([
            {
                $lookup: {
                    from: 'locations',
                    localField: 'location',
                    foreignField: '_id',
                    as: 'locationData'
                }
            },
            { $unwind: { path: '$locationData', preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: '$locationData.name',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);

        // Recent verifications
        const recentVerifications = await Verification.find()
            .populate('asset_id', 'km_number description')
            .populate('verified_by', 'name')
            .sort({ verification_date: -1 })
            .limit(5);

        // Monthly trend (last 6 months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthlyAssets = await Asset.aggregate([
            { $match: { createdAt: { $gte: sixMonthsAgo } } },
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' }
                    },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } }
        ]);

        res.json({
            summary: {
                totalAssets,
                totalValue: Math.round(totalValue),
                recentRequests,
                recentTransfers,
                pendingRequests,
                pendingTransfers,
                checkedOutAssets,
                overdueAssets
            },
            assetsByStatus,
            assetsByClassification,
            assetsByLocation,
            recentVerifications,
            monthlyTrend: monthlyAssets
        });
    } catch (err) {
        console.error('Dashboard stats error:', err);
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
