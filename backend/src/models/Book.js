const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  author: { type: String, required: true, trim: true },
  isbn: { type: String, required: true, unique: true, trim: true },
  category: { type: String, trim: true, default: 'General' },
  description: { type: String, trim: true },
  publisher: { type: String, trim: true },
  publishedYear: { type: Number },
  coverImage: { type: String },
  quantity: { type: Number, required: true, min: 0, default: 1 },
  available: { type: Number, min: 0, default: 1 },
  location: { type: String, trim: true }, // shelf/rack info
  language: { type: String, default: 'English' },
  pages: { type: Number },
  tags: [{ type: String }],
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

bookSchema.index({ title: 'text', author: 'text', isbn: 'text', category: 'text' });

module.exports = mongoose.model('Book', bookSchema);
