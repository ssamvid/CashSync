const { Schema, model } = require('mongoose');

// Roles from FR-01 and FR-12
const ROLES = ['owner', 'staff', 'super_admin', 'customer'];

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ROLES, required: true },
  // Owners, staff and customers belong to one business; a Super Admin does not
  business: {
    type: Schema.Types.ObjectId,
    ref: 'Business',
    required() { return this.role !== 'super_admin'; },
  },
  active: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = model('User', userSchema);
module.exports.ROLES = ROLES;
