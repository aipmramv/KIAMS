const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema({
  // Core Identification
  asset_number: { type: String },
  km_number: { type: String, required: true, unique: true },
  description: { type: String, required: true },

  // Classification & Grouping
  classification: { type: String, required: true },
  grouping: { type: String },

  // Financial & Lifecycle
  capitalization_date: { type: Date },
  asset_life: { type: Number },
  purchase_value: { type: Number, required: true },

  // Details & Specification
  brand: { type: String },
  model_number: { type: String },
  serial_number: { type: String },
  ledger_quantity: { type: Number, default: 1 },

  // Custody & Usage
  custodian: { type: String },
  current_user: { type: String },
  department: { type: String },
  asset_coordinator: { type: String },
  team_tribe: { type: String },
  ongoing_project: { type: String },
  weekly_usage: { type: Number },

  // Location
  location: { type: String },
  floor: { type: String },
  laboratory: { type: String },

  // Verification & Condition
  current_status: {
    type: String,
    enum: ['In Use', 'In Storage', 'Under Repair', 'Disposed', 'Lost', 'Sold'],
    default: 'In Storage'
  },
  verification_status: { type: String },
  verified_on: { type: Date },
  usable_condition: { type: String },
  working_condition: { type: String },
  condition_comments: { type: String },

  // Attachments (Storing URLs or file paths)
  invoice_url: { type: String },
  warranty_certificate_url: { type: String },
  calibration_certificate_url: { type: String },
  asset_photo_url: { type: String },

  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Asset', assetSchema);
