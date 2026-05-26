const mongoose = require('mongoose');

const keySchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  type: { type: String, enum: ['7days', '31days', '91days', 'lifetime'], required: true },
  durationDays: Number,
  status: { type: String, enum: ['active', 'used', 'expired', 'revoked'], default: 'active' },
  generatedBy: String,
  usedBy: String,
  usedAt: Date,
  expiresAt: Date,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Key', keySchema);