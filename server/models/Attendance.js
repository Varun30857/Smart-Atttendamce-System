const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
    session: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Session',
        required: true
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    date: { type: Date, default: Date.now },
    status: {
        type: String,
        enum: ['Present', 'Late', 'Absent'],
        default: 'Present'
    },
    locationVerified: { type: Boolean, default: false },
    location: {
        latitude: { type: Number },
        longitude: { type: Number }
    },
    deviceInfo: { type: Object } // Store IP, User-Agent, etc.
}, { timestamps: true });

// Prevent duplicate attendance for the same session
attendanceSchema.index({ session: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
