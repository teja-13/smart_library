const mongoose = require('mongoose');

const issuedBookSchema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  returnedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  issueDate: { type: Date, default: Date.now },
  dueDate: { type: Date, required: true },
  returnDate: { type: Date },
  status: { type: String, enum: ['issued', 'returned', 'overdue', 'lost'], default: 'issued' },
  renewCount: { type: Number, default: 0 },
  notes: { type: String },
}, { timestamps: true });

// Auto-mark overdue
issuedBookSchema.methods.checkOverdue = function () {
  if (this.status === 'issued' && new Date() > this.dueDate) {
    this.status = 'overdue';
  }
  return this;
};

module.exports = mongoose.model('IssuedBook', issuedBookSchema);
