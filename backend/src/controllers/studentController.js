const User = require('../models/User');
const IssuedBook = require('../models/IssuedBook');
const Fine = require('../models/Fine');

// GET /api/students
const getStudents = async (req, res) => {
  try {
    const { search, approved, page = 1, limit = 20 } = req.query;
    const query = { role: 'student' };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { rollNumber: { $regex: search, $options: 'i' } },
      ];
    }
    if (approved !== undefined) query.approved = approved === 'true';

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [students, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      User.countDocuments(query),
    ]);

    res.json({ students, total });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/students/approve/:id
const approveStudent = async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found.' });
    if (student.role !== 'student') return res.status(400).json({ message: 'User is not a student.' });
    if (student.approved) return res.status(400).json({ message: 'Student already approved.' });

    student.approved = true;
    await student.save();
    res.json({ message: `${student.name} has been approved.`, student });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/students/:id
const deleteStudent = async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found.' });
    if (student.role !== 'student') return res.status(400).json({ message: 'User is not a student.' });

    // Check for active issues
    const active = await IssuedBook.countDocuments({ student: req.params.id, status: { $in: ['issued', 'overdue'] } });
    if (active > 0)
      return res.status(400).json({ message: `Cannot delete: student has ${active} active book(s) issued.` });

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Student account removed.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/students/:id
const getStudent = async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student || student.role !== 'student')
      return res.status(404).json({ message: 'Student not found.' });

    const [issued, fines] = await Promise.all([
      IssuedBook.find({ student: req.params.id }).populate('book', 'title author isbn').sort({ createdAt: -1 }).limit(10),
      Fine.find({ student: req.params.id, paid: false }),
    ]);

    res.json({ student, recentIssues: issued, unpaidFines: fines, totalUnpaidFine: fines.reduce((s, f) => s + f.amount, 0) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getStudents, approveStudent, deleteStudent, getStudent };
