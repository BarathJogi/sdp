const mongoose = require('mongoose');

const establishmentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a name'],
        unique: true
    },
    type: {
        type: String,
        enum: ['MESS', 'SHOP'],
        required: true
    },
    code: {
        type: String,
        unique: true,
        uppercase: true
    },
    manager: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    subscribers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Pre-save hook to generate access code if not present
establishmentSchema.pre('save', function (next) {
    if (!this.code) {
        // Simple code generation: 3 letters of name + 4 random numbers
        const prefix = this.name.substring(0, 3).toUpperCase();
        const randomNum = Math.floor(1000 + Math.random() * 9000); // 4 digit
        this.code = `${prefix}-${randomNum}`;
    }
    next();
});

module.exports = mongoose.model('Establishment', establishmentSchema);
