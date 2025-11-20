const mongoose = require('mongoose');

const assetGroupSchema = new mongoose.Schema({
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true },
    classification_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Classification', required: true },
    description: { type: String },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AssetGroup', assetGroupSchema);
