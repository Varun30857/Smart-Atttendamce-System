const express = require('express');
const { markAttendance, getMyAttendance, getSessionAttendance } = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/mark/:token', protect, authorize('student', 'teacher', 'admin'), markAttendance);
router.get('/my', protect, getMyAttendance);
router.get('/session/:sessionId', protect, authorize('teacher', 'admin'), getSessionAttendance);

module.exports = router;
