const User = require('../models/User');
const Book = require('../models/Book');
const IssuedBook = require('../models/IssuedBook');
const Fine = require('../models/Fine');

// GET /api/admins
const getAdmins = async (req, res) => {
  try {
    const admins = await User.find({ role: 'admin' }).sort({ createdAt: -1 });
    res.json(admins);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/admins
const addAdmin = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: 'Name, email, and password are required.' });

    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ message: 'Email already in use.' });

    const admin = await User.create({ name, email, password, role: 'admin', approved: true, phone });
    res.status(201).json({ message: 'Admin created.', admin });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/admins/stats  — dashboard summary
const getStats = async (req, res) => {
  try {
    const [totalBooks, totalStudents, totalLibrarians, issuedCount, overdueCount, unpaidFinesAgg, pendingApprovals] = await Promise.all([
      Book.countDocuments(),
      User.countDocuments({ role: 'student', approved: true }),
      User.countDocuments({ role: 'librarian' }),
      IssuedBook.countDocuments({ status: 'issued' }),
      IssuedBook.countDocuments({ status: 'overdue' }),
      Fine.aggregate([{ $match: { paid: false } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      User.countDocuments({ role: 'student', approved: false }),
    ]);

    res.json({
      totalBooks,
      totalStudents,
      totalLibrarians,
      issuedCount,
      overdueCount,
      pendingApprovals,
      totalUnpaidFines: unpaidFinesAgg[0]?.total || 0,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAdmins, addAdmin, getStats };
