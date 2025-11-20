const mongoose = require('mongoose');

const conditionSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    code: { type: String, required: true, unique: true },
    grade: { type: String, enum: ['Excellent', 'Good', 'Fair', 'Poor', 'Non-Functional'], required: true },
    description: { type: String },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Condition', conditionSchema);
