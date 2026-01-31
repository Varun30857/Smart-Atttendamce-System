const jwt = require('jsonwebtoken');
const Attendance = require('../models/Attendance');
const Session = require('../models/Session');
const Class = require('../models/Class');

// Helper to calculate distance in meters
const getDistanceFromLatLonInKm = (lat1, lon1, lat2, lon2) => {
    var R = 6371; // Radius of the earth in km
    var dLat = deg2rad(lat2 - lat1);
    var dLon = deg2rad(lon2 - lon1);
    var a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2)
        ;
    var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c * 1000; // Return meters
}

const deg2rad = (deg) => deg * (Math.PI / 180);

// @desc    Mark attendance via Signed Token
// @route   POST /api/attendance/mark/:token
// @access  Private (Student)
const markAttendance = async (req, res) => {
    const { token } = req.params;
    const { latitude, longitude, fingerprint } = req.body;

    try {
        // 1. Validate Token Signature and Expiry
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const { sessionId } = decoded;

        // 2. Fetch Session and check status
        const session = await Session.findById(sessionId);
        if (!session) return res.status(404).json({ message: 'Session no longer exists' });

        if (!session.isActive || new Date() > session.endTime) {
            return res.status(400).json({ message: 'This attendance session has expired' });
        }

        // 3. Prevent Duplicate Attendance (One per student per session)
        const alreadyMarked = await Attendance.findOne({ session: sessionId, student: req.user._id });
        if (alreadyMarked) return res.status(400).json({ message: 'You have already marked attendance for this session' });

        // 4. Location Validation (Anti-Proxy)
        let locationVerified = false;
        if (session.location && session.location.latitude) {
            if (!latitude || !longitude) {
                return res.status(400).json({ message: 'Location access is mandatory for this session' });
            }

            const distance = getDistanceFromLatLonInKm(
                session.location.latitude,
                session.location.longitude,
                latitude,
                longitude
            );

            if (distance > session.location.radius) {
                return res.status(400).json({
                    message: `Verification failed. You are ${Math.round(distance)}m away from the classroom (Limit: ${session.location.radius}m).`
                });
            }
            locationVerified = true;
        }

        // 5. Device Restriction (Anti-Proxy)
        // Generate a fingerprint hash from headers + body data
        const userAgent = req.headers['user-agent'];
        const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress;

        // Check if this device (userAgent + fingerprint) has already been used in this session
        const deviceMatch = await Attendance.findOne({
            session: sessionId,
            'deviceInfo.userAgent': userAgent,
            'deviceInfo.fingerprint': fingerprint
        });

        if (deviceMatch && deviceMatch.student.toString() !== req.user._id.toString()) {
            return res.status(400).json({ message: 'Security Alert: This device was already used by another student for this session.' });
        }

        // 6. Record Attendance
        const attendance = await Attendance.create({
            session: sessionId,
            student: req.user._id,
            status: 'Present',
            locationVerified,
            location: { latitude, longitude },
            deviceInfo: {
                userAgent,
                ip: clientIp,
                fingerprint
            }
        });

        // Ensure user is in the class student list (convenience for demo)
        const cls = await Class.findById(session.class);
        if (!cls.students.includes(req.user._id)) {
            cls.students.push(req.user._id);
            await cls.save();
        }

        res.status(201).json({ success: true, attendance });

    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Session QR has expired. Please ask the teacher to refresh.' });
        }
        if (err.name === 'JsonWebTokenError') {
            return res.status(401).json({ message: 'Invalid or tampered attendance token' });
        }
        res.status(500).json({ message: err.message });
    }
};

// @desc    Get attendance for a student
// @route   GET /api/attendance/my
// @access  Private (Student)
const getMyAttendance = async (req, res) => {
    const attendance = await Attendance.find({ student: req.user._id }).populate({
        path: 'session',
        populate: { path: 'class', select: 'name subjectCode' }
    });
    res.json(attendance);
};

// @desc    Get attendance for a session (Teacher)
// @route   GET /api/attendance/session/:sessionId
// @access  Private (Teacher)
const getSessionAttendance = async (req, res) => {
    const attendees = await Attendance.find({ session: req.params.sessionId }).populate('student', 'name email studentId');
    res.json(attendees);
};

module.exports = { markAttendance, getMyAttendance, getSessionAttendance };
