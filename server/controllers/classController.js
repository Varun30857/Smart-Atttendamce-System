const Class = require('../models/Class');
const User = require('../models/User');

// @desc    Create a class
// @route   POST /api/classes
// @access  Private (Admin/Teacher)
const createClass = async (req, res) => {
    const { name, subjectCode, schedule } = req.body;

    const newClass = await Class.create({
        name,
        subjectCode,
        schedule,
        teacher: req.user._id // The creator is the teacher
    });

    res.status(201).json(newClass);
};

// @desc    Get all classes
// @route   GET /api/classes
// @access  Private
const getClasses = async (req, res) => {
    let classes;
    if (req.user.role === 'teacher') {
        classes = await Class.find({ teacher: req.user._id });
    } else if (req.user.role === 'student') {
        classes = await Class.find({ students: req.user._id }).populate('teacher', 'name');
    } else {
        classes = await Class.find({}).populate('teacher', 'name'); // Admin sees all
    }
    res.json(classes);
};

// @desc    Get single class
// @route   GET /api/classes/:id
// @access  Private
const getClassById = async (req, res) => {
    const cls = await Class.findById(req.params.id).populate('students', 'name email studentId');
    if (cls) {
        res.json(cls);
    } else {
        res.status(404).json({ message: 'Class not found' });
    }
}

// @desc    Enroll student in class
// @route   POST /api/classes/:id/enroll
// @access  Private (Admin/Teacher)
const enrollStudent = async (req, res) => {
    const { studentEmail } = req.body;
    const cls = await Class.findById(req.params.id);

    if (!cls) return res.status(404).json({ message: 'Class not found' });

    const student = await User.findOne({ email: studentEmail });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    if (cls.students.includes(student._id)) {
        return res.status(400).json({ message: 'Student already enrolled' });
    }

    cls.students.push(student._id);
    await cls.save();

    res.json(cls);
};

module.exports = { createClass, getClasses, getClassById, enrollStudent };
