const mongoose = require('mongoose');

const scrapDisposalSchema = new mongoose.Schema({
    disposal_number: { type: String, required: true, unique: true },
    asset_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset' }, // Legacy single asset
    assets: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Asset' }], // New: multiple assets
    disposal_type: {
        type: String,
        enum: ['Scrap', 'Sale', 'Donation', 'Write-Off'],
        required: true
    },
    reason_code: { type: mongoose.Schema.Types.ObjectId, ref: 'ReasonCode', required: true },
    disposal_date: { type: Date, default: Date.now },
    book_value: { type: Number },
    disposal_value: { type: Number, default: 0 },
    initiated_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    approved_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approval_date: { type: Date },
    buyer_details: { type: String },
    disposal_certificate: { type: String },
    status: {
        type: String,
        enum: ['Pending Approval', 'Approved', 'Disposed', 'Cancelled'],
        default: 'Pending Approval'
    },
    notes: { type: String },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ScrapDisposal', scrapDisposalSchema);
