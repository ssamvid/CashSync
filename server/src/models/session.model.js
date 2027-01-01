const { Schema, model } = require('mongoose');

// A signed-in browser. Only a hash of the cookie is kept, so a leaked database cannot be used to sign in (NFR-02)
const sessionSchema = new Schema({
  tokenHash: { type: String, required: true, unique: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  // MongoDB deletes the session by itself after this time
  expiresAt: { type: Date, required: true, expires: 0 },
});

module.exports = model('Session', sessionSchema);
