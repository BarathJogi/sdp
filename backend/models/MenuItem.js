const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
    establishment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Establishment',
        required: true
    },
    name: {
        type: String,
        required: [true, 'Please add a dish name']
    },
    price: {
        type: Number,
        default: 0
    },
    category: {
        type: String,
        default: 'General'
    },
    isAvailable: {
        type: Boolean,
        default: true
    },
    // For Mess Daily Menus
    date: {
        type: Date
    },
    mealType: {
        type: String,
        enum: ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACKS', 'ALL_DAY'],
        default: 'ALL_DAY'
    },
    // For AI Ratings aggregation later
    ratingSum: {
        type: Number,
        default: 0
    },
    ratingCount: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('MenuItem', menuItemSchema);
