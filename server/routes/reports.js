const express = require('express');
const router = express.Router();
const Asset = require('../models/Asset');
const { auth } = require('../middleware/authMiddleware');

// Get aggregated stats for charts
router.get('/stats', auth, async (req, res) => {
    try {
        const [
            statusStats,
            departmentStats,
            conditionStats
        ] = await Promise.all([
            Asset.aggregate([
                {
                    $lookup: {
                        from: 'statuses',
                        localField: 'current_status',
                        foreignField: '_id',
                        as: 'status'
                    }
                },
                { $unwind: '$status' },
                { $group: { _id: '$status.name', count: { $sum: 1 } } }
            ]),
            Asset.aggregate([
                {
                    $lookup: {
                        from: 'departments',
                        localField: 'department',
                        foreignField: '_id',
                        as: 'dept'
                    }
                },
                { $unwind: { path: '$dept', preserveNullAndEmptyArrays: true } },
                { $group: { _id: '$dept.name', count: { $sum: 1 } } }
            ]),
            Asset.aggregate([
                {
                    $lookup: {
                        from: 'conditions',
                        localField: 'usable_condition',
                        foreignField: '_id',
                        as: 'condition'
                    }
                },
                { $unwind: { path: '$condition', preserveNullAndEmptyArrays: true } },
                { $group: { _id: '$condition.name', count: { $sum: 1 } } }
            ])
        ]);

        res.json({
            statusStats: statusStats.map(s => ({ name: s._id || 'Unknown', value: s.count })),
            departmentStats: departmentStats.map(s => ({ name: s._id || 'Unassigned', value: s.count })),
            conditionStats: conditionStats.map(s => ({ name: s._id || 'Unknown', value: s.count }))
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Generate detailed report based on filters
router.post('/generate', auth, async (req, res) => {
    try {
        const {
            startDate,
            endDate,
            department,
            status,
            location
        } = req.body;

        let query = {};

        if (startDate && endDate) {
            query.createdAt = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }

        if (department) query.department = department;
        if (status) query.current_status = status;
        if (location) query.location = location;

        const assets = await Asset.find(query)
            .populate('classification', 'name')
            .populate('department', 'name')
            .populate('location', 'name')
            .populate('current_status', 'name')
            .populate('usable_condition', 'name')
            .populate('asset_coordinator', 'name');

        res.json(assets);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
