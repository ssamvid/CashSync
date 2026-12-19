const { Schema, model } = require('mongoose');
const { CHANNELS } = require('./message.model');

// Customer records, used for orders and inactivity flags (FR-02, FR-05)
const customerSchema = new Schema({
  business: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
  name: { type: String, trim: true },
  phone: { type: String, trim: true },
  // Identifies the customer when their messages arrive (FR-13)
  channel: { type: String, enum: CHANNELS },
  channelUserId: { type: String },
}, { timestamps: true });

customerSchema.index(
  { business: 1, channel: 1, channelUserId: 1 },
  { unique: true, partialFilterExpression: { channelUserId: { $type: 'string' } } },
);

module.exports = model('Customer', customerSchema);
