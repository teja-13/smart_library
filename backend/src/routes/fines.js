const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const { getFinesByStudent, payFine, getAllFines } = require('../controllers/fineController');

router.get('/', protect, authorize('admin', 'librarian'), getAllFines);
router.get('/:studentId', protect, getFinesByStudent);
router.put('/pay/:id', protect, authorize('admin', 'librarian'), payFine);

module.exports = router;
