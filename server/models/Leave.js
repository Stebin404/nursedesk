const mongoose = require('mongoose');

const date = { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ };

const leaveSchema = new mongoose.Schema(
  {
    nurse: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    from: date,
    to: date,
    reason: { type: String, trim: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Leave', leaveSchema);