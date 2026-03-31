const axios = require('axios');
const Book = require('../models/Book');
const IssuedBook = require('../models/IssuedBook');
const User = require('../models/User');
const Fine = require('../models/Fine');
const Reservation = require('../models/Reservation');

const DUE_DAYS = 14; // books due in 14 days

// GET /api/books
const getBooks = async (req, res) => {
  try {
    const { search, page = 1, limit = 12, category } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
        { isbn: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }
    if (category) query.category = { $regex: category, $options: 'i' };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [books, total] = await Promise.all([
      Book.find(query).populate('addedBy', 'name email').sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      Book.countDocuments(query),
    ]);

    res.json({ books, total, page: parseInt(page), limit: parseInt(limit), totalPages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/books
const addBook = async (req, res) => {
  try {
    const { title, author, isbn, category, quantity, description, publisher, publishedYear, coverImage, location, language, pages, tags } = req.body;
    if (!title || !author || !isbn || !quantity)
      return res.status(400).json({ message: 'Title, author, ISBN, and quantity are required.' });

    const exists = await Book.findOne({ isbn });
    if (exists) return res.status(409).json({ message: 'A book with this ISBN already exists.' });

    const book = await Book.create({
      title, author, isbn, category, quantity,
      available: quantity,
      description, publisher, publishedYear, coverImage, location, language, pages,
      tags: tags || [],
      addedBy: req.user._id,
    });

    res.status(201).json({ message: 'Book added successfully.', book });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/books/:id
const updateBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found.' });

    const allowedFields = ['title', 'author', 'category', 'description', 'publisher', 'publishedYear', 'coverImage', 'location', 'language', 'pages', 'tags'];
    allowedFields.forEach(f => { if (req.body[f] !== undefined) book[f] = req.body[f]; });

    // Handle quantity change
    if (req.body.quantity !== undefined) {
      const diff = req.body.quantity - book.quantity;
      book.quantity = req.body.quantity;
      book.available = Math.max(0, book.available + diff);
    }

    await book.save();
    res.json({ message: 'Book updated.', book });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/books/:id
const deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found.' });

    // Check if any copies are currently issued
    const activeIssues = await IssuedBook.countDocuments({ book: req.params.id, status: { $in: ['issued', 'overdue'] } });
    if (activeIssues > 0)
      return res.status(400).json({ message: `Cannot delete: ${activeIssues} copies currently issued.` });

    await Book.findByIdAndDelete(req.params.id);
    await Reservation.deleteMany({ book: req.params.id });
    res.json({ message: 'Book deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/books/issue
const issueBook = async (req, res) => {
  try {
    const { bookId, studentId } = req.body;
    if (!bookId || !studentId)
      return res.status(400).json({ message: 'bookId and studentId are required.' });

    const [book, student] = await Promise.all([
      Book.findById(bookId),
      User.findById(studentId),
    ]);

    if (!book) return res.status(404).json({ message: 'Book not found.' });
    if (!student) return res.status(404).json({ message: 'Student not found.' });
    if (student.role !== 'student') return res.status(400).json({ message: 'Can only issue books to students.' });
    if (!student.approved) return res.status(400).json({ message: 'Student account is not approved.' });
    if (book.available < 1) return res.status(400).json({ message: 'No copies available.' });

    // Check unpaid fines
    const unpaidFines = await Fine.countDocuments({ student: studentId, paid: false });
    if (unpaidFines > 0)
      return res.status(400).json({ message: 'Student has unpaid fines. Please clear them first.' });

    // Check already issued
    const alreadyIssued = await IssuedBook.findOne({ book: bookId, student: studentId, status: { $in: ['issued', 'overdue'] } });
    if (alreadyIssued) return res.status(400).json({ message: 'This book is already issued to this student.' });

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + DUE_DAYS);

    const issued = await IssuedBook.create({
      book: bookId,
      student: studentId,
      issuedBy: req.user._id,
      dueDate,
    });

    book.available -= 1;
    await book.save();

    // Fulfill reservation if exists
    await Reservation.findOneAndUpdate(
      { book: bookId, student: studentId, status: 'pending' },
      { status: 'fulfilled' }
    );

    const populated = await issued.populate([
      { path: 'book', select: 'title author isbn' },
      { path: 'student', select: 'name email rollNumber' },
    ]);

    res.status(201).json({ message: 'Book issued successfully.', issuedBook: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/books/return
const returnBook = async (req, res) => {
  try {
    const { bookId, studentId } = req.body;
    if (!bookId || !studentId)
      return res.status(400).json({ message: 'bookId and studentId are required.' });

    const issue = await IssuedBook.findOne({
      book: bookId, student: studentId, status: { $in: ['issued', 'overdue'] }
    });
    if (!issue) return res.status(404).json({ message: 'No active issue record found for this book and student.' });

    issue.returnDate = new Date();
    issue.status = 'returned';
    issue.returnedBy = req.user._id;
    await issue.save();

    // Calculate fine if overdue
    let fine = null;
    if (new Date() > issue.dueDate) {
      const daysOverdue = Math.ceil((new Date() - issue.dueDate) / (1000 * 60 * 60 * 24));
      const finePerDay = parseInt(process.env.FINE_PER_DAY) || 5;
      const amount = daysOverdue * finePerDay;

      // Only create fine if one doesn't exist
      const existingFine = await Fine.findOne({ issuedBook: issue._id });
      if (!existingFine) {
        fine = await Fine.create({
          student: studentId,
          issuedBook: issue._id,
          amount,
          daysOverdue,
          reason: `Returned ${daysOverdue} day(s) late`,
        });
      }
    }

    const book = await Book.findById(bookId);
    if (book) {
      book.available = Math.min(book.quantity, book.available + 1);
      await book.save();
    }

    res.json({
      message: fine ? `Book returned. Fine of ₹${fine.amount} applied for ${fine.daysOverdue} overdue day(s).` : 'Book returned successfully.',
      issuedBook: issue,
      fine,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/books/issue/barcode
const issueByBarcode = async (req, res) => {
  try {
    const { isbn, rollNumber } = req.body;
    if (!isbn || !rollNumber)
      return res.status(400).json({ message: 'isbn and rollNumber are required.' });

    const [book, student] = await Promise.all([
      Book.findOne({ isbn }),
      User.findOne({ rollNumber }),
    ]);

    if (!book) return res.status(404).json({ message: `No book found with ISBN: ${isbn}` });
    if (!student) return res.status(404).json({ message: `No student found with roll number: ${rollNumber}` });

    // Delegate to issueBook logic
    req.body.bookId = book._id.toString();
    req.body.studentId = student._id.toString();
    return issueBook(req, res);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/books/return/barcode
const returnByBarcode = async (req, res) => {
  try {
    const { isbn, rollNumber } = req.body;
    if (!isbn || !rollNumber)
      return res.status(400).json({ message: 'isbn and rollNumber are required.' });

    const [book, student] = await Promise.all([
      Book.findOne({ isbn }),
      User.findOne({ rollNumber }),
    ]);

    if (!book) return res.status(404).json({ message: `No book found with ISBN: ${isbn}` });
    if (!student) return res.status(404).json({ message: `No student found with roll number: ${rollNumber}` });

    req.body.bookId = book._id.toString();
    req.body.studentId = student._id.toString();
    return returnBook(req, res);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/books/isbn/:isbn  — fetch from Google Books API
const getBookByISBN = async (req, res) => {
  try {
    const { isbn } = req.params;
    const apiKey = process.env.GOOGLE_BOOKS_API_KEY;
    const url = `https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}${apiKey ? `&key=${apiKey}` : ''}`;

    const response = await axios.get(url, { timeout: 8000 });
    if (!response.data.items || response.data.items.length === 0)
      return res.status(404).json({ message: 'No book found with this ISBN on Google Books.' });

    const info = response.data.items[0].volumeInfo;
    res.json({
      title: info.title || '',
      author: (info.authors || []).join(', '),
      description: info.description || '',
      publisher: info.publisher || '',
      publishedYear: info.publishedDate ? parseInt(info.publishedDate.substring(0, 4)) : undefined,
      coverImage: info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail || '',
      pages: info.pageCount,
      language: info.language,
      category: (info.categories || [])[0] || '',
      isbn,
    });
  } catch (err) {
    if (err.code === 'ECONNABORTED') return res.status(408).json({ message: 'Google Books API timeout.' });
    res.status(500).json({ message: 'Failed to fetch from Google Books.' });
  }
};

// GET /api/books/issued/:studentId
const getIssuedByStudent = async (req, res) => {
  try {
    const issues = await IssuedBook.find({ student: req.params.studentId })
      .populate('book', 'title author isbn coverImage category')
      .populate('issuedBy', 'name')
      .sort({ createdAt: -1 });

    // Auto mark overdue
    const now = new Date();
    const updated = issues.map(i => {
      const obj = i.toObject();
      if (obj.status === 'issued' && now > new Date(obj.dueDate)) obj.status = 'overdue';
      return obj;
    });

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/books/all-issued  (admin/librarian)
const getAllIssued = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = status ? { status } : {};
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [issues, total] = await Promise.all([
      IssuedBook.find(query)
        .populate('book', 'title author isbn')
        .populate('student', 'name email rollNumber')
        .populate('issuedBy', 'name')
        .sort({ createdAt: -1 })
        .skip(skip).limit(parseInt(limit)),
      IssuedBook.countDocuments(query),
    ]);
    res.json({ issues, total });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getBooks, addBook, updateBook, deleteBook, issueBook, returnBook, issueByBarcode, returnByBarcode, getBookByISBN, getIssuedByStudent, getAllIssued };
