const mongoose = require('mongoose');

const verificationPlanSchema = new mongoose.Schema({
    plan_id: { type: String, required: true, unique: true },
    plan_name: { type: String, required: true },
    created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    created_date: { type: Date, default: Date.now },

    // Filters
    filters: {
        department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
        location: { type: mongoose.Schema.Types.ObjectId, ref: 'Location' },
        classification: { type: mongoose.Schema.Types.ObjectId, ref: 'Classification' },
        status: { type: mongoose.Schema.Types.ObjectId, ref: 'Status' }
    },

    // Assets in plan
    assets: [{
        asset_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset', required: true },
        verification_status: { type: String, enum: ['Pending', 'Verified', 'Not Found'], default: 'Pending' },
        verified_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        verified_date: { type: Date },
        verification_photo: { type: String },
        current_condition: { type: String },
        remarks: { type: String },
        found_location: { type: mongoose.Schema.Types.ObjectId, ref: 'Location' }
    }],

    // Status counters
    status: { type: String, enum: ['Draft', 'Active', 'Completed', 'Cancelled'], default: 'Draft' },
    total_assets: { type: Number, default: 0 },
    verified_count: { type: Number, default: 0 },
    pending_count: { type: Number, default: 0 },
    not_found_count: { type: Number, default: 0 },
    completion_date: { type: Date }
});

module.exports = mongoose.model('VerificationPlan', verificationPlanSchema);
