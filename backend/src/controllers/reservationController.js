const Reservation = require('../models/Reservation');
const Book = require('../models/Book');
const IssuedBook = require('../models/IssuedBook');
const Fine = require('../models/Fine');

const DUE_DAYS = 14;

// POST /api/reservations
const createReservation = async (req, res) => {
  try {
    const { bookId, studentId } = req.body;
    if (!bookId || !studentId)
      return res.status(400).json({ message: 'bookId and studentId are required.' });

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: 'Book not found.' });

    const exists = await Reservation.findOne({ book: bookId, student: studentId, status: 'pending' });
    if (exists) return res.status(409).json({ message: 'You already have a pending reservation for this book.' });

    // Set expiry 7 days from now if book is available
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const reservation = await Reservation.create({
      book: bookId,
      student: studentId,
      expiresAt,
    });

    const populated = await reservation.populate([
      { path: 'book', select: 'title author isbn' },
      { path: 'student', select: 'name email rollNumber' },
    ]);

    res.status(201).json({ message: 'Reservation created.', reservation: populated });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Reservation already exists.' });
    res.status(500).json({ message: err.message });
  }
};

// GET /api/reservations/:bookId  — queue for a book
const getQueue = async (req, res) => {
  try {
    const reservations = await Reservation.find({ book: req.params.bookId, status: 'pending' })
      .populate('student', 'name email rollNumber')
      .sort({ createdAt: 1 });

    const queue = reservations.map((r, i) => ({ ...r.toObject(), position: i + 1 }));
    res.json(queue);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/reservations/student/:studentId
const getStudentReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ student: req.params.studentId })
      .populate('book', 'title author isbn coverImage available')
      .sort({ createdAt: -1 });

    // Add queue positions
    const withPositions = await Promise.all(reservations.map(async (r) => {
      const obj = r.toObject();
      if (r.status === 'pending') {
        const pos = await Reservation.countDocuments({ book: r.book._id, status: 'pending', createdAt: { $lte: r.createdAt } });
        obj.position = pos;
      }
      return obj;
    }));

    res.json(withPositions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/reservations/:id
const cancelReservation = async (req, res) => {
  try {
    const res2 = await Reservation.findById(req.params.id);
    if (!res2) return res.status(404).json({ message: 'Reservation not found.' });
    res2.status = 'cancelled';
    await res2.save();
    res.json({ message: 'Reservation cancelled.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/reservations  — all reservations (admin/librarian)
const getAllReservations = async (req, res) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status) query.status = status;

    const reservations = await Reservation.find(query)
      .populate('book', 'title author isbn coverImage available')
      .populate('student', 'name email rollNumber')
      .sort({ createdAt: -1 });

    res.json(reservations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/reservations/:id/accept  — accept a reservation (admin/librarian)
const acceptReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id)
      .populate('book')
      .populate('student');

    if (!reservation) return res.status(404).json({ message: 'Reservation not found.' });
    if (reservation.status !== 'pending')
      return res.status(400).json({ message: `Reservation is already ${reservation.status}.` });

    const book = reservation.book;
    const student = reservation.student;

    if (!book) return res.status(404).json({ message: 'Associated book not found.' });
    if (!student) return res.status(404).json({ message: 'Associated student not found.' });
    if (!student.approved) return res.status(400).json({ message: 'Student account is not approved.' });
    if (book.available < 1) return res.status(400).json({ message: 'No copies available to issue.' });

    // Check unpaid fines
    const unpaidFines = await Fine.countDocuments({ student: student._id, paid: false });
    if (unpaidFines > 0)
      return res.status(400).json({ message: 'Student has unpaid fines. Please clear them before issuing.' });

    // Check if already issued
    const alreadyIssued = await IssuedBook.findOne({
      book: book._id, student: student._id, status: { $in: ['issued', 'overdue'] }
    });
    if (alreadyIssued)
      return res.status(400).json({ message: 'This book is already issued to this student.' });

    // Create the IssuedBook record
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + DUE_DAYS);

    const issued = await IssuedBook.create({
      book: book._id,
      student: student._id,
      issuedBy: req.user._id,
      dueDate,
    });

    // Decrement available count
    book.available -= 1;
    await book.save();

    // Mark reservation as fulfilled
    reservation.status = 'fulfilled';
    await reservation.save();

    const populated = await issued.populate([
      { path: 'book', select: 'title author isbn' },
      { path: 'student', select: 'name email rollNumber' },
    ]);

    res.json({
      message: `Reservation accepted. "${book.title}" issued to ${student.name} — due in ${DUE_DAYS} days.`,
      issuedBook: populated,
      reservation,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createReservation, getQueue, getStudentReservations, cancelReservation, getAllReservations, acceptReservation };
