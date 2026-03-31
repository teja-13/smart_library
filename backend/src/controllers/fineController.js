const Fine = require('../models/Fine');
const IssuedBook = require('../models/IssuedBook');

// GET /api/fines/:studentId
const getFinesByStudent = async (req, res) => {
  try {
    const fines = await Fine.find({ student: req.params.studentId })
      .populate({ path: 'issuedBook', populate: { path: 'book', select: 'title author isbn' } })
      .sort({ createdAt: -1 });
    res.json(fines);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/fines/pay/:id
const payFine = async (req, res) => {
  try {
    const fine = await Fine.findById(req.params.id);
    if (!fine) return res.status(404).json({ message: 'Fine not found.' });
    if (fine.paid) return res.status(400).json({ message: 'Fine already paid.' });

    fine.paid = true;
    fine.paidAt = new Date();
    fine.paidTo = req.user._id;
    await fine.save();

    res.json({ message: 'Fine marked as paid.', fine });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/fines  — all fines (admin/librarian)
const getAllFines = async (req, res) => {
  try {
    const { paid, page = 1, limit = 20 } = req.query;
    const query = paid !== undefined ? { paid: paid === 'true' } : {};
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [fines, total] = await Promise.all([
      Fine.find(query)
        .populate('student', 'name email rollNumber')
        .populate({ path: 'issuedBook', populate: { path: 'book', select: 'title author' } })
        .sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      Fine.countDocuments(query),
    ]);
    res.json({ fines, total });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getFinesByStudent, payFine, getAllFines };
