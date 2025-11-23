const express = require('express');
const router = express.Router();
const Asset = require('../models/Asset');
const AssetRequest = require('../models/AssetRequest');
const AssetTransfer = require('../models/AssetTransfer');
const CheckInOut = require('../models/CheckInOut');
const Verification = require('../models/Verification');

const { auth } = require('../middleware/authMiddleware');
const Department = require('../models/Department');

// Get dashboard statistics
router.get('/stats', auth, async (req, res) => {
    try {
        const { role, id, name, department } = req.user;

        let assetMatch = {};
        let requestMatch = {};
        let transferMatch = {};
        let checkInOutMatch = {};

        if (role === 'User') {
            // Users see their own assets and requests
            assetMatch = { current_user: name };
            requestMatch = { requested_by: id };
            // For transfers/checkouts, we might not have direct user link easily without lookup, 
            // but let's assume they can see global counts or 0 for now to keep it safe.
            // Actually, let's show 0 for things they shouldn't manage.
        } else if (role === 'Manager' || role === 'Coordinator') {
            // Managers see assets in their department
            if (department) {
                const deptDoc = await Department.findOne({ name: department });
                if (deptDoc) {
                    assetMatch = { department: deptDoc._id };
                }
            }
        }

        // Asset statistics
        const totalAssets = await Asset.countDocuments(assetMatch);
        const assetsByStatus = await Asset.aggregate([
            { $match: assetMatch },
            { $group: { _id: '$current_status', count: { $sum: 1 } } }
        ]);

        // Calculate total value
        const valueAgg = await Asset.aggregate([
            { $match: assetMatch },
            { $group: { _id: null, totalValue: { $sum: { $toDouble: '$purchase_value' } } } }
        ]);
        const totalValue = valueAgg.length > 0 ? valueAgg[0].totalValue : 0;

        // Recent transactions
        const recentRequests = await AssetRequest.countDocuments({
            ...requestMatch,
            createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
        });

        const recentTransfers = await AssetTransfer.countDocuments({
            ...transferMatch,
            createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
        });

        // Pending items
        const pendingRequests = await AssetRequest.countDocuments({ ...requestMatch, status: 'Pending' });
        const pendingTransfers = await AssetTransfer.countDocuments({ ...transferMatch, status: 'Pending' });
        const checkedOutAssets = await CheckInOut.countDocuments({ ...checkInOutMatch, status: 'Checked Out' });
        const overdueAssets = await CheckInOut.countDocuments({ ...checkInOutMatch, status: 'Overdue' });

        // Assets by classification
        const assetsByClassification = await Asset.aggregate([
            { $match: assetMatch },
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
            { $match: assetMatch },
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
            .populate({
                path: 'asset_id',
                match: assetMatch,
                select: 'km_number description'
            })
            .populate('verified_by', 'name')
            .sort({ verification_date: -1 })
            .limit(5);

        // Filter out verifications where asset didn't match (if any)
        const filteredVerifications = recentVerifications.filter(v => v.asset_id);

        // Monthly trend (last 6 months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthlyAssets = await Asset.aggregate([
            { $match: { ...assetMatch, createdAt: { $gte: sixMonthsAgo } } },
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
            recentVerifications: filteredVerifications,
            monthlyTrend: monthlyAssets
        });
    } catch (err) {
        console.error('Dashboard stats error:', err);
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
