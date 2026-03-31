const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const { getAdmins, addAdmin, getStats } = require('../controllers/adminController');

router.get('/', protect, authorize('admin'), getAdmins);
router.post('/', protect, authorize('admin'), addAdmin);
router.get('/stats', protect, authorize('admin', 'librarian'), getStats);

module.exports = router;
