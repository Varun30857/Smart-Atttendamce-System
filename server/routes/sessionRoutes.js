const express = require('express');
const { createSession, getActiveSession, endSession, getSessionsByClass } = require('../controllers/sessionController');
const { protect, authorize } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/', protect, authorize('teacher', 'admin'), createSession);
router.get('/active/:classId', protect, getActiveSession);
router.get('/history/:classId', protect, authorize('teacher', 'admin'), getSessionsByClass);
router.put('/:id/end', protect, authorize('teacher', 'admin'), endSession);

module.exports = router;
