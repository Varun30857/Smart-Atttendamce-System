const jwt = require('jsonwebtoken');
const Session = require('../models/Session');
const Class = require('../models/Class');

// @desc    Create a new attendance session
// @route   POST /api/sessions
// @access  Private (Teacher)
const createSession = async (req, res) => {
    const { classId, durationMinutes, latitude, longitude, radius } = req.body;

    const cls = await Class.findById(classId);
    if (!cls) return res.status(404).json({ message: 'Class not found' });

    if (cls.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Not authorized' });
    }

    const duration = durationMinutes || 10;
    const endTime = new Date(Date.now() + duration * 60000);

    const session = await Session.create({
        class: classId,
        teacher: req.user._id,
        endTime,
        location: { latitude, longitude, radius: radius || 100 } // Default 100m radius
    });

    // Generate signed session token with expiry
    const signedSessionToken = jwt.sign(
        { sessionId: session._id, exp: Math.floor(endTime / 1000) },
        process.env.JWT_SECRET
    );

    res.status(201).json({
        ...session._doc,
        signedToken: signedSessionToken
    });
};

// @desc    Get active session for a class (for students to check/teacher to monitor)
// @route   GET /api/sessions/active/:classId
// @access  Private
const getActiveSession = async (req, res) => {
    // Find session that is active and not expired
    const session = await Session.findOne({
        class: req.params.classId,
        isActive: true,
        endTime: { $gt: Date.now() }
    });

    if (session) {
        res.json(session);
    } else {
        res.status(404).json({ message: 'No active session found' });
    }
};

// @desc    End a session manually
// @route   PUT /api/sessions/:id/end
// @access  Private (Teacher)
const endSession = async (req, res) => {
    const session = await Session.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    if (session.teacher.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized' });
    }

    session.isActive = false;
    session.endTime = Date.now();
    await session.save();

    res.json(session);
};

// @desc    Get all sessions for a class (History)
// @route   GET /api/sessions/history/:classId
// @access  Private (Teacher)
const getSessionsByClass = async (req, res) => {
    const sessions = await Session.find({ class: req.params.classId })
        .sort({ createdAt: -1 }); // Newest first
    res.json(sessions);
};

module.exports = { createSession, getActiveSession, endSession, getSessionsByClass };
