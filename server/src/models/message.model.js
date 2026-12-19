const { Schema, model } = require('mongoose');

// Supported messaging integrations (FR-13)
const CHANNELS = ['telegram', 'whatsapp', 'messenger'];

// Every incoming customer message is recorded before order extraction (FR-13)
const messageSchema = new Schema({
  business: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
  channel: { type: String, enum: CHANNELS, required: true },
  // The message's ID on the messaging platform
  externalId: { type: String, required: true },
  // The sender's ID on the messaging platform
  sender: { type: String, required: true },
  customer: { type: Schema.Types.ObjectId, ref: 'Customer' },
  text: { type: String, default: '' },
  receivedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['received', 'processed', 'failed'], default: 'received' },
  error: String,
  // The pending order created from this message, if any
  order: { type: Schema.Types.ObjectId, ref: 'Order' },
}, { timestamps: true });

// The same platform message is stored only once, which prevents duplicate processing (FR-13)
messageSchema.index({ channel: 1, externalId: 1 }, { unique: true });
messageSchema.index({ business: 1, receivedAt: -1 });

module.exports = model('Message', messageSchema);
module.exports.CHANNELS = CHANNELS;
