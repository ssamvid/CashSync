const { Schema, model } = require('mongoose');

// Payment records (FR-02)
const paymentSchema = new Schema({
  business: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
  date: { type: Date, required: true },
  customer: { type: Schema.Types.ObjectId, ref: 'Customer' },
  order: { type: Schema.Types.ObjectId, ref: 'Order' },
  amount: { type: Number, required: true, min: 0 },
  method: { type: String, trim: true },
  import: { type: Schema.Types.ObjectId, ref: 'Import' },
}, { timestamps: true });

paymentSchema.index({ business: 1, date: 1 });

module.exports = model('Payment', paymentSchema);
