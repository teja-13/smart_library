const mongoose = require('mongoose');

const fineSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  issuedBook: { type: mongoose.Schema.Types.ObjectId, ref: 'IssuedBook', required: true },
  amount: { type: Number, required: true, min: 0 },
  daysOverdue: { type: Number, default: 0 },
  paid: { type: Boolean, default: false },
  paidAt: { type: Date },
  paidTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reason: { type: String, default: 'Overdue return' },
}, { timestamps: true });

module.exports = mongoose.model('Fine', fineSchema);
