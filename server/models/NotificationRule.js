const mongoose = require('mongoose');

const notificationRuleSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    code: { type: String, required: true, unique: true },
    trigger_event: { type: String, required: true },
    notification_type: { type: String, enum: ['Email', 'SMS', 'In-App', 'All'], default: 'Email' },
    recipients: { type: String },
    description: { type: String },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('NotificationRule', notificationRuleSchema);
