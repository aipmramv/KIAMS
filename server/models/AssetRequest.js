const mongoose = require('mongoose');

const assetRequestSchema = new mongoose.Schema({
    request_number: { type: String, required: true, unique: true },
    asset_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset' }, // Legacy single asset
    assets: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Asset' }], // New: multiple assets
    requested_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    request_type: { type: String, enum: ['New Asset', 'Transfer', 'Temporary Use', 'New Allocation', 'Replacement', 'Repair', 'Return'], required: true },
    justification: { type: String, required: true },
    requested_date: { type: Date, default: Date.now },
    required_by_date: { type: Date },
    status: {
        type: String,
        enum: ['Pending', 'Approved', 'Rejected', 'Fulfilled'],
        default: 'Pending'
    },
    approved_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approval_date: { type: Date },
    approval_comments: { type: String },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AssetRequest', assetRequestSchema);
