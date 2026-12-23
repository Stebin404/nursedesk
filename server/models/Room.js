const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    number: { type: String, required: true, unique: true, trim: true },
    status: { type: String, enum: ['available', 'occupied', 'cleaning'], default: 'available' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Room', roomSchema);