const { GoogleGenerativeAI } = require('@google/generative-ai');
const MenuItem = require('../models/MenuItem');
const Establishment = require('../models/Establishment');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'YOUR_API_KEY');

// @desc    Generate Next Month's Menu
// @route   POST /api/ai/generate-menu
// @access  Private (Manager)
const generateMenu = async (req, res) => {
    const { month, year } = req.body; // e.g., month=3 (April), year=2024

    // Check constraints
    if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({ message: 'AI Service Unavailable: API Key missing' });
    }

    // internal logic: fetch high rated items from previous month
    // For MVP, just fetch all items with rating > 4.0
    const highRatedItems = await MenuItem.find({
        ratingSum: { $gt: 0 },
        $expr: { $gt: [{ $divide: ["$ratingSum", "$ratingCount"] }, 4.0] }
    }).limit(20).select('name category');

    const lowRatedItems = await MenuItem.find({
        ratingSum: { $gt: 0 },
        $expr: { $lt: [{ $divide: ["$ratingSum", "$ratingCount"] }, 2.5] }
    }).limit(20).select('name category');

    const prompt = `
    You are a Menu Planner for a Student Mess.
    
    Context:
    - High rated items (Include often): ${highRatedItems.map(i => i.name).join(', ')}
    - Low rated items (Avoid): ${lowRatedItems.map(i => i.name).join(', ')}
    
    Task:
    Generate a JSON menu for the first 7 days of the specified month (${month}/${year}).
    Format:
    [
      { "date": "YYYY-MM-DD", "mealType": "LUNCH", "items": ["Rice", "Main Dish", "Side"] },
      { "date": "YYYY-MM-DD", "mealType": "DINNER", "items": ["Roti", "Main Dish", "Side"] }
    ]
    Include 2 meals per day (Lunch, Dinner).
    Output strictly valid JSON.
    `;

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Clean markdown if present
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '');
        const menuPlan = JSON.parse(jsonStr);

        res.status(200).json({ menuPlan });
    } catch (error) {
        console.error('AI Error:', error);
        res.status(500).json({ message: 'Failed to generate menu', error: error.message });
    }
};

module.exports = {
    generateMenu
};
