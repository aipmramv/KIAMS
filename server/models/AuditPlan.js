const mongoose = require('mongoose');

const auditPlanSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    code: { type: String, required: true, unique: true },
    frequency: { type: String, enum: ['Monthly', 'Quarterly', 'Semi-Annual', 'Annual'], required: true },
    description: { type: String },
    next_audit_date: { type: Date },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AuditPlan', auditPlanSchema);
