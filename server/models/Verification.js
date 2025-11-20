const mongoose = require('mongoose');

const verificationSchema = new mongoose.Schema({
    verification_number: { type: String, required: true, unique: true },
    audit_plan_id: { type: mongoose.Schema.Types.ObjectId, ref: 'AuditPlan' },
    asset_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset', required: true },
    verification_date: { type: Date, default: Date.now },
    verified_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    location_verified: { type: mongoose.Schema.Types.ObjectId, ref: 'Location' },
    condition_verified: { type: mongoose.Schema.Types.ObjectId, ref: 'Condition' },
    physical_status: {
        type: String,
        enum: ['Found', 'Not Found', 'Damaged', 'Missing'],
        required: true
    },
    discrepancies: { type: String },
    action_required: { type: String },
    status: {
        type: String,
        enum: ['Completed', 'Pending Action', 'Resolved'],
        default: 'Completed'
    },
    notes: { type: String },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Verification', verificationSchema);
