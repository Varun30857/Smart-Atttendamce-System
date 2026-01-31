const mongoose = require('mongoose');

const classSchema = new mongoose.Schema({
    name: { type: String, required: true },
    subjectCode: { type: String, required: true },
    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    students: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    schedule: {
        type: String, // e.g., "Mon 10:00-11:00"
    }
}, { timestamps: true });

module.exports = mongoose.model('Class', classSchema);
