const { Schema, model } = require('mongoose');

// One data import, with the rows that were rejected and why (FR-02, NFR-04)
const importSchema = new Schema({
  business: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
  type: { type: String, enum: ['sales', 'stock', 'products', 'customers', 'payments'], required: true },
  fileName: { type: String, trim: true },
  importedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  acceptedCount: { type: Number, default: 0 },
  // Malformed, incomplete and duplicate rows are reported here
  rejectedRows: [{ row: Number, reason: String, _id: false }],
}, { timestamps: true });

module.exports = model('Import', importSchema);
