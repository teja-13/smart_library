const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'fulfilled', 'cancelled', 'expired'], default: 'pending' },
  expiresAt: { type: Date },
  notifiedAt: { type: Date },
}, { timestamps: true });

reservationSchema.index({ book: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('Reservation', reservationSchema);
