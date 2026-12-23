const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, enum: ['doctor', 'nurse'], required: true },
    phone: { type: String, required: true, match: [/^\+?[0-9 -]{7,15}$/, 'Enter a valid phone number'] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Contact', contactSchema);
