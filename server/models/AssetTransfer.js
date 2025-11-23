const mongoose = require('mongoose');

const assetTransferSchema = new mongoose.Schema({
    transfer_number: { type: String, required: true, unique: true },
    asset_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset' }, // Legacy single asset
    assets: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Asset' }], // New: multiple assets
    from_location: { type: mongoose.Schema.Types.ObjectId, ref: 'Location' },
    to_location: { type: mongoose.Schema.Types.ObjectId, ref: 'Location', required: true },
    from_user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    to_user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    from_department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    to_department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    movement_type: { type: mongoose.Schema.Types.ObjectId, ref: 'MovementType', required: true },
    reason_code: { type: mongoose.Schema.Types.ObjectId, ref: 'ReasonCode' },
    transfer_date: { type: Date, default: Date.now },
    initiated_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    approved_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: {
        type: String,
        enum: ['Pending', 'In Transit', 'Completed', 'Cancelled'],
        default: 'Pending'
    },
    notes: { type: String },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AssetTransfer', assetTransferSchema);
