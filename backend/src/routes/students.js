const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const { getStudents, approveStudent, deleteStudent, getStudent } = require('../controllers/studentController');

router.get('/', protect, authorize('admin', 'librarian'), getStudents);
router.get('/:id', protect, authorize('admin', 'librarian'), getStudent);
router.put('/approve/:id', protect, authorize('admin', 'librarian'), approveStudent);
router.delete('/:id', protect, authorize('admin', 'librarian'), deleteStudent);

module.exports = router;
