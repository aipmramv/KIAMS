const mongoose = require('mongoose');

const assetHistorySchema = new mongoose.Schema({
    asset_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Asset',
        required: true
    },
    action_type: {
        type: String,
        enum: ['created', 'updated', 'transferred', 'checked_out', 'checked_in', 'verified', 'disposed', 'requested'],
        required: true
    },
    action_date: {
        type: Date,
        default: Date.now
    },
    performed_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    description: {
        type: String,
        required: true
    },
    metadata: {
        transaction_id: String,
        from_location: String,
        to_location: String,
        from_department: String,
        to_department: String,
        from_status: String,
        to_status: String,
        changes: mongoose.Schema.Types.Mixed
    }
}, {
    timestamps: true
});

// Index for faster queries
assetHistorySchema.index({ asset_id: 1, action_date: -1 });

module.exports = mongoose.model('AssetHistory', assetHistorySchema);
