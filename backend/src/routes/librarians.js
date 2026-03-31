const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const { getLibrarians, addLibrarian, deleteLibrarian } = require('../controllers/librarianController');

router.get('/', protect, authorize('admin', 'librarian'), getLibrarians);
router.post('/', protect, authorize('admin'), addLibrarian);
router.delete('/:id', protect, authorize('admin'), deleteLibrarian);

module.exports = router;
