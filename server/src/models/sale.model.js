const { Schema, model } = require('mongoose');

// Approved sales records, used for date- and product-level forecasts (FR-02, FR-04)
const saleSchema = new Schema({
  business: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
  date: { type: Date, required: true },
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  customer: { type: Schema.Types.ObjectId, ref: 'Customer' },
  // Returns are recorded as negative quantities, as in the UCI data
  quantity: { type: Number, required: true },
  amount: { type: Number, required: true },
  // The import that added this record, if any (NFR-04)
  import: { type: Schema.Types.ObjectId, ref: 'Import' },
}, { timestamps: true });

saleSchema.index({ business: 1, date: 1 });
saleSchema.index({ business: 1, product: 1, date: 1 });

module.exports = model('Sale', saleSchema);
