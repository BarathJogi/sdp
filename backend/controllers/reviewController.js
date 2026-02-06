const Review = require('../models/Review');
const MenuItem = require('../models/MenuItem');

// @desc    Add a review
// @route   POST /api/reviews
// @access  Private (Student)
const addReview = async (req, res) => {
    try {
        console.log('Adding Review:', req.body);
        const { menuItemId, rating, comment } = req.body;

        const menuItem = await MenuItem.findById(menuItemId);
        const userId = req.user.id;

        if (!menuItem) {
            return res.status(404).json({ message: 'Menu Item not found' });
        }

        // Validation: 24 Hour Rule
        // "Clicking a dish opens a rating modal... Valid ONLY for the last 24 hours."
        // This implies we can only rate items served in the last 24 hours.
        // If menuItem has a date, check it.
        if (menuItem.date) {
            const itemDate = new Date(menuItem.date);
            const now = new Date();
            const diffHours = Math.abs(now - itemDate) / 36e5;

            // If the item date is in the future, can't review? Or if it's too old.
            // Assuming 'date' is the serving date.
            // User says "Valid ONLY for the last 24 hours". 
            // Let's assume this means "Within 24 hours of serving".
            // If today is 07th, and item was 05th, diff > 24 hours (roughly).

            // However, if the item was just created for "Today's Lunch", and it's barely served, that's fine.
            // Let's just check if it's *too old* (> 24h past the date).
            // Actually, if 'date' is just the day (00:00:00), we add 24h to it to encompass the day.
            // Let's settle on: can't review items older than 48 hours to be safe for "last 24 hours" logic + serving time.
            // The prompt says strictly "last 24 hours".
            // If the item was served Yesterday Lunch (24+ hours ago), maybe invalid?
            // Let's skip complex date math for MVP unless crucial. 
            // I will implement a simple check: if check creation time of item? No, 'date' field.

            // Strict Interpretation:
            const oneDay = 24 * 60 * 60 * 1000;
            // set itemDate to end of that day
            const itemDateEnd = new Date(itemDate).setHours(23, 59, 59);
            if (now - itemDateEnd > oneDay) {
                return res.status(400).json({ message: 'Review window closed (24h limit)' });
            }
        }

        const review = await Review.create({
            user: userId,
            menuItem: menuItemId,
            rating,
            comment
        });

        // Update aggregation on MenuItem for fast AI lookup
        // Simple naive update
        menuItem.ratingSum = (menuItem.ratingSum || 0) + rating;
        menuItem.ratingCount = (menuItem.ratingCount || 0) + 1;
        await menuItem.save();

        res.status(201).json(review);
    } catch (error) {
        console.error('Add Review Error:', error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get reviews for an item or establishment
// @route   GET /api/reviews/:menuItemId
// @access  Public
const getReviews = async (req, res) => {
    // Basic getting
    const reviews = await Review.find({ menuItem: req.params.menuItemId })
        .populate('user', 'name')
        .sort('-createdAt');

    res.status(200).json(reviews);
};

module.exports = {
    addReview,
    getReviews
};
