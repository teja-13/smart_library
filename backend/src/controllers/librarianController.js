const User = require('../models/User');
const bcrypt = require('bcryptjs');

// GET /api/librarians
const getLibrarians = async (req, res) => {
  try {
    const librarians = await User.find({ role: 'librarian' }).sort({ createdAt: -1 });
    res.json(librarians);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/librarians
const addLibrarian = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    if (password.length < 6)
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });

    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ message: 'Email already in use.' });

    const librarian = await User.create({
      name, email, password,
      role: 'librarian',
      approved: true,
      phone: phone || undefined,
    });

    res.status(201).json({ message: 'Librarian created successfully.', librarian });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/librarians/:id
const deleteLibrarian = async (req, res) => {
  try {
    const lib = await User.findById(req.params.id);
    if (!lib || lib.role !== 'librarian')
      return res.status(404).json({ message: 'Librarian not found.' });

    // Prevent deleting self
    if (lib._id.toString() === req.user._id.toString())
      return res.status(400).json({ message: 'You cannot delete your own account.' });

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Librarian removed.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getLibrarians, addLibrarian, deleteLibrarian };
