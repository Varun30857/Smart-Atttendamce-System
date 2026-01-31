const express = require('express');
const { createClass, getClasses, getClassById, enrollStudent } = require('../controllers/classController');
const { protect, authorize } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/')
    .get(protect, getClasses)
    .post(protect, authorize('admin', 'teacher'), createClass);

router.route('/:id')
    .get(protect, getClassById);

router.route('/:id/enroll')
    .post(protect, enrollStudent); // Allow students to self-enroll? Or teacher only? Let's say teacher/admin.
// Actually, maybe student can enroll with a code? Keeping it open for now or just teacher.

module.exports = router;
