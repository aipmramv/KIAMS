const mongoose = require('mongoose');

const checkInOutSchema = new mongoose.Schema({
    transaction_number: { type: String, required: true, unique: true },
    asset_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset', required: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    transaction_type: { type: String, enum: ['Check-Out', 'Check-In'], required: true },
    checkout_date: { type: Date },
    expected_return_date: { type: Date },
    actual_return_date: { type: Date },
    purpose: { type: String },
    condition_at_checkout: { type: mongoose.Schema.Types.ObjectId, ref: 'Condition' },
    condition_at_return: { type: mongoose.Schema.Types.ObjectId, ref: 'Condition' },
    status: {
        type: String,
        enum: ['Checked Out', 'Returned', 'Overdue'],
        default: 'Checked Out'
    },
    notes: { type: String },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('CheckInOut', checkInOutSchema);
