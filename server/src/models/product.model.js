const { Schema, model } = require('mongoose');

// The business catalogue that order messages are matched against (FR-02, FR-03, FR-11)
const productSchema = new Schema({
  business: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
  name: { type: String, required: true, trim: true },
  unit: { type: String, trim: true, default: 'pcs' },
  price: { type: Number, min: 0 },
  stock: { type: Number, min: 0, default: 0 },
  // Inactive products cannot be ordered (FR-03)
  active: { type: Boolean, default: true },
}, { timestamps: true });

productSchema.index({ business: 1, name: 1 }, { unique: true });

module.exports = model('Product', productSchema);
