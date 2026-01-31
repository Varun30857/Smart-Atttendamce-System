const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
    class: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Class',
        required: true
    },
    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    isActive: { type: Boolean, default: true },
    startTime: { type: Date, default: Date.now },
    endTime: { type: Date }, // Auto-close after this time
    location: {
        latitude: Number,
        longitude: Number,
        radius: Number // in meters
    }
}, { timestamps: true });

module.exports = mongoose.model('Session', sessionSchema);
