// server/routes/reports.js
const express = require('express');
const router = express.Router();
const Asset = require('../models/Asset');
const CheckInOut = require('../models/CheckInOut');
const Location = require('../models/Location');
const User = require('../models/User');
const Classification = require('../models/Classification');
const Department = require('../models/Department');
const Status = require('../models/Status');
const Condition = require('../models/Condition');
const Coordinator = require('../models/Coordinator');
const AssetGroup = require('../models/AssetGroup');
const { auth } = require('../middleware/authMiddleware');

// Get aggregated stats for charts
router.get('/stats', auth, async (req, res) => {
    try {
        const [statusStats, departmentStats, conditionStats] = await Promise.all([
            Asset.aggregate([
                { $lookup: { from: 'statuses', localField: 'current_status', foreignField: '_id', as: 'status' } },
                { $unwind: '$status' },
                { $group: { _id: '$status.name', count: { $sum: 1 } } }
            ]),
            Asset.aggregate([
                { $lookup: { from: 'departments', localField: 'department', foreignField: '_id', as: 'dept' } },
                { $unwind: { path: '$dept', preserveNullAndEmptyArrays: true } },
                { $group: { _id: '$dept.name', count: { $sum: 1 } } }
            ]),
            Asset.aggregate([
                { $lookup: { from: 'conditions', localField: 'usable_condition', foreignField: '_id', as: 'condition' } },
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
        const { startDate, endDate, department, status, location } = req.body || {};
        console.log('Generate Report Request Body:', req.body);
        let query = {};
        if (startDate && endDate) {
            query.createdAt = { $gte: new Date(startDate), $lte: new Date(endDate) };
        }
        if (department) query.department = department;
        if (status) query.current_status = status;
        if (location) query.location = location;

        console.log('Generate Report Query:', JSON.stringify(query));

        const assets = await Asset.find(query)
            .populate('classification', 'name')
            .populate('department', 'name')
            .populate('location', 'name')
            .populate('current_status', 'name')
            .populate('usable_condition', 'name')
            .populate('asset_coordinator', 'name');

        res.json(assets);
    } catch (err) {
        console.error('Error generating report:', err);
        const fs = require('fs');
        fs.writeFileSync('server_error.log', `Error: ${err.message}\nStack: ${err.stack}\n`);
        res.status(500).json({ message: err.message });
    }
});

// Transaction History Report
router.get('/transactions', auth, async (req, res) => {
    try {
        const transactions = await CheckInOut.find()
            .populate('asset_id', 'asset_number description')
            .populate('user_id', 'name email')
            .populate('condition_at_checkout condition_at_return', 'name grade')
            .sort({ createdAt: -1 });
        res.json(transactions);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Location Utilization Report
router.get('/location-utilization', auth, async (req, res) => {
    try {
        const data = await Asset.aggregate([
            { $lookup: { from: 'locations', localField: 'location', foreignField: '_id', as: 'loc' } },
            { $unwind: { path: '$loc', preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: '$loc.name',
                    totalAssets: { $sum: 1 },
                    occupiedPercent: { $avg: { $cond: [{ $eq: ['$current_status.name', 'In Use'] }, 1, 0] } }
                }
            },
            {
                $project: {
                    location: '$_id',
                    totalAssets: 1,
                    occupiedPercent: { $multiply: ['$occupiedPercent', 100] },
                    availablePercent: { $subtract: [100, { $multiply: ['$occupiedPercent', 100] }] }
                }
            }
        ]);
        res.json(data);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// User Activity Report (basic placeholder)
router.get('/user-activity', auth, async (req, res) => {
    try {
        const users = await User.find()
            .select('name email lastLogin')
            .sort({ lastLogin: -1 })
            .limit(100);
        const activity = users.map(u => ({
            user: { name: u.name, email: u.email },
            loginTime: u.lastLogin,
            page: 'N/A',
            action: 'login'
        }));
        res.json(activity);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
