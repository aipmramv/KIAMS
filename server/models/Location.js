const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    code: { type: String, required: true, unique: true },
    type: { type: String, enum: ['Building', 'Floor', 'Room', 'Laboratory', 'Warehouse'], required: true },
    parent_location_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Location' },
    description: { type: String },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Location', locationSchema);
