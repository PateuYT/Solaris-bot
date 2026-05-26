const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  userId: String,
  keyUsed: String,
  planType: String,
  expiresAt: Date,
  status: { type: String, default: 'active' },
  stripeSubscriptionId: String,
  renewedTimes: { type: Number, default: 0 }
});

module.exports = mongoose.model('Subscription', subscriptionSchema);