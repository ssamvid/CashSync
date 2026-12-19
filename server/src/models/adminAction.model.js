const { Schema, model } = require('mongoose');

// A record of each Super Admin action (FR-12)
const adminActionSchema = new Schema({
  admin: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true },
  targetType: String,
  targetId: Schema.Types.ObjectId,
  details: String,
}, { timestamps: { createdAt: true, updatedAt: false } });

module.exports = model('AdminAction', adminActionSchema);
