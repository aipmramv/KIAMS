const express = require('express');
const router = express.Router();
const VerificationPlan = require('../models/VerificationPlan');
const Asset = require('../models/Asset');
const { auth } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const { generateTransactionId } = require('../utils/idGenerator');

// GET all plans
router.get('/', auth, async (req, res) => {
    try {
        const plans = await VerificationPlan.find()
            .populate('created_by', 'name')
            .sort({ created_date: -1 });
        res.json(plans);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST create new plan
router.post('/', auth, async (req, res) => {
    try {
        const { plan_name, filters } = req.body;

        // Validate plan name
        if (!plan_name || plan_name.trim() === '') {
            return res.status(400).json({ message: 'Plan name is required' });
        }

        // Build asset query from filters
        const query = {};
        if (filters && filters.department) query.department = filters.department;
        if (filters && filters.location) query.location = filters.location;
        if (filters && filters.classification) query.classification = filters.classification;
        if (filters && filters.status) query.current_status = filters.status;

        // Fetch matching assets
        const matchingAssets = await Asset.find(query);

        // Create plan
        const plan = new VerificationPlan({
            plan_id: generateTransactionId('VP'),
            plan_name,
            created_by: req.user._id || req.user.id,
            filters: filters || {},
            assets: matchingAssets.map(asset => ({ asset_id: asset._id })),
            total_assets: matchingAssets.length,
            pending_count: matchingAssets.length
        });

        const savedPlan = await plan.save();
        res.status(201).json(savedPlan);
    } catch (err) {
        console.error('Error creating verification plan:', err);
        res.status(400).json({ message: err.message });
    }
});

// GET single plan
router.get('/:id', auth, async (req, res) => {
    try {
        const plan = await VerificationPlan.findById(req.params.id)
            .populate('created_by', 'name')
            .populate('assets.asset_id')
            .populate('assets.verified_by', 'name');
        if (!plan) return res.status(404).json({ message: 'Plan not found' });
        res.json(plan);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST verify asset
router.post('/:id/verify-asset', auth, upload.single('photo'), async (req, res) => {
    try {
        const { asset_id, condition, remarks, found_location } = req.body;
        const plan = await VerificationPlan.findById(req.params.id);

        if (!plan) return res.status(404).json({ message: 'Plan not found' });

        const assetIndex = plan.assets.findIndex(a => a.asset_id.toString() === asset_id);
        if (assetIndex === -1) return res.status(404).json({ message: 'Asset not in plan' });

        // Update asset verification
        plan.assets[assetIndex].verification_status = condition === 'Not Found' ? 'Not Found' : 'Verified';
        plan.assets[assetIndex].verified_by = req.user._id || req.user.id;
        plan.assets[assetIndex].verified_date = new Date();
        plan.assets[assetIndex].current_condition = condition;
        plan.assets[assetIndex].remarks = remarks;
        if (found_location) plan.assets[assetIndex].found_location = found_location;
        if (req.file) plan.assets[assetIndex].verification_photo = req.file.path.replace(/\\/g, '/').replace('server/', '');

        // Update counters
        plan.verified_count = plan.assets.filter(a => a.verification_status === 'Verified').length;
        plan.not_found_count = plan.assets.filter(a => a.verification_status === 'Not Found').length;
        plan.pending_count = plan.assets.filter(a => a.verification_status === 'Pending').length;

        // Check if complete
        if (plan.pending_count === 0) {
            plan.status = 'Completed';
            plan.completion_date = new Date();
        } else {
            plan.status = 'Active';
        }

        await plan.save();
        res.json(plan);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// PUT update plan status
router.put('/:id/status', auth, async (req, res) => {
    try {
        const { status } = req.body;
        const plan = await VerificationPlan.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );
        res.json(plan);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// ---------------------------------------------------
// Export verification plan to Excel
// ---------------------------------------------------
router.get('/:id/export', auth, async (req, res) => {
    try {
        const plan = await VerificationPlan.findById(req.params.id);
        if (!plan) return res.status(404).json({ message: 'Plan not found' });

        const ExcelJS = require('exceljs');
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('Verification Plan');

        // Define columns
        sheet.columns = [
            { header: 'Asset ID', key: 'asset_id', width: 30 },
            { header: 'Verification Status', key: 'verification_status', width: 20 },
            { header: 'Verified By', key: 'verified_by', width: 30 },
            { header: 'Verified Date', key: 'verified_date', width: 20 },
            { header: 'Condition', key: 'current_condition', width: 20 },
            { header: 'Remarks', key: 'remarks', width: 30 },
            { header: 'Found Location', key: 'found_location', width: 30 },
            { header: 'Discrepancy', key: 'discrepancy', width: 15 }
        ];

        // Populate rows
        plan.assets.forEach(a => {
            sheet.addRow({
                asset_id: a.asset_id.toString(),
                verification_status: a.verification_status,
                verified_by: a.verified_by ? a.verified_by.toString() : '',
                verified_date: a.verified_date ? a.verified_date.toISOString().split('T')[0] : '',
                current_condition: a.current_condition || '',
                remarks: a.remarks || '',
                found_location: a.found_location ? a.found_location.toString() : '',
                discrepancy: a.discrepancy ? 'Yes' : 'No'
            });
        });

        // Set response headers for file download
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=${plan.plan_id}_export.xlsx`);
        await workbook.xlsx.write(res);
        res.end();
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: err.message });
    }
});

// ---------------------------------------------------
// Import verified data from Excel
// ---------------------------------------------------
router.post('/:id/import', auth, upload.single('file'), async (req, res) => {
    try {
        const plan = await VerificationPlan.findById(req.params.id);
        if (!plan) return res.status(404).json({ message: 'Plan not found' });

        const ExcelJS = require('exceljs');
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.readFile(req.file.path);
        const sheet = workbook.getWorksheet(1);

        // Iterate rows (skip header row)
        sheet.eachRow((row, rowNumber) => {
            if (rowNumber === 1) return; // header
            const [assetId, status, verifiedBy, verifiedDate, condition, remarks, foundLocation, discrepancy] = row.values.slice(1);
            const asset = plan.assets.find(a => a.asset_id.toString() === assetId);
            if (asset) {
                asset.verification_status = status;
                asset.verified_by = verifiedBy || asset.verified_by;
                asset.verified_date = verifiedDate ? new Date(verifiedDate) : asset.verified_date;
                asset.current_condition = condition || asset.current_condition;
                asset.remarks = remarks || asset.remarks;
                asset.found_location = foundLocation || asset.found_location;
                asset.discrepancy = discrepancy === 'Yes';
            }
        });

        // Recalculate counters
        plan.verified_count = plan.assets.filter(a => a.verification_status === 'Verified').length;
        plan.not_found_count = plan.assets.filter(a => a.verification_status === 'Not Found').length;
        plan.pending_count = plan.assets.filter(a => a.verification_status === 'Pending').length;
        if (plan.pending_count === 0) {
            plan.status = 'Completed';
            plan.completion_date = new Date();
        } else {
            plan.status = 'Active';
        }
        await plan.save();
        res.json(plan);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
