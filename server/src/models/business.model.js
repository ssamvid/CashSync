const { Schema, model } = require('mongoose');

// A business using CashSync. Every business record points to one, which keeps business data separate (FR-01)
const businessSchema = new Schema({
  name: { type: String, required: true, trim: true },
  // Messaging accounts, used to link incoming messages to the correct business (FR-13)
  channels: {
    messengerPageId: { type: String, unique: true, sparse: true },
    telegramBotId: { type: String, unique: true, sparse: true },
    whatsappPhoneNumberId: { type: String, unique: true, sparse: true },
  },
  active: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = model('Business', businessSchema);
