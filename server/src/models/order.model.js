const { Schema, model } = require('mongoose');

// One product line in an order: product name, quantity and unit (FR-11)
const itemSchema = new Schema({
  // Empty when the product was not recognised in the catalogue (FR-11)
  product: { type: Schema.Types.ObjectId, ref: 'Product' },
  // The product name as it was written in the message
  name: { type: String, required: true, trim: true },
  // Empty when the message gave no quantity; the order is then flagged (FR-11)
  quantity: { type: Number, min: 1 },
  unit: { type: String, trim: true },
}, { _id: false });

// Orders keep items, quantities and status (FR-03); orders from messages start as pending (FR-11, FR-13)
const orderSchema = new Schema({
  business: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
  customer: { type: Schema.Types.ObjectId, ref: 'Customer' },
  items: {
    type: [itemSchema],
    validate: { validator: (items) => items.length > 0, message: 'An order needs at least one item' },
  },
  status: { type: String, enum: ['pending', 'confirmed', 'rejected'], default: 'pending' },
  source: { type: String, enum: ['message', 'customer', 'manual'], required: true },
  message: { type: Schema.Types.ObjectId, ref: 'Message' },
  // Incomplete or unrecognised details for the business to check (FR-11)
  issues: [String],
  // A person confirms or rejects the order; it is never confirmed automatically (FR-07)
  decidedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  decidedAt: Date,
}, { timestamps: true });

orderSchema.index({ business: 1, status: 1, createdAt: -1 });

module.exports = model('Order', orderSchema);
