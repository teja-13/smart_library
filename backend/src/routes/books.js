const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getBooks, addBook, updateBook, deleteBook,
  issueBook, returnBook, issueByBarcode, returnByBarcode,
  getBookByISBN, getIssuedByStudent, getAllIssued
} = require('../controllers/bookController');

// Public / student
router.get('/', protect, getBooks);
router.get('/isbn/:isbn', protect, getBookByISBN);
router.get('/issued/:studentId', protect, getIssuedByStudent);
router.get('/all-issued', protect, authorize('admin', 'librarian'), getAllIssued);

// Librarian + Admin
router.post('/', protect, authorize('admin', 'librarian'), addBook);
router.put('/:id', protect, authorize('admin', 'librarian'), updateBook);
router.delete('/:id', protect, authorize('admin', 'librarian'), deleteBook);

router.post('/issue', protect, authorize('admin', 'librarian'), issueBook);
router.post('/return', protect, authorize('admin', 'librarian'), returnBook);
router.post('/issue/barcode', protect, authorize('admin', 'librarian'), issueByBarcode);
router.post('/return/barcode', protect, authorize('admin', 'librarian'), returnByBarcode);

module.exports = router;
