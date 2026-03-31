const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const { createReservation, getQueue, getStudentReservations, cancelReservation, getAllReservations, acceptReservation } = require('../controllers/reservationController');

router.get('/', protect, authorize('admin', 'librarian'), getAllReservations);
router.post('/', protect, createReservation);
router.get('/student/:studentId', protect, getStudentReservations);
router.put('/:id/accept', protect, authorize('admin', 'librarian'), acceptReservation);
router.get('/:bookId', protect, getQueue);
router.delete('/:id', protect, cancelReservation);

module.exports = router;
