const MenuItem = require('../models/MenuItem');
const Establishment = require('../models/Establishment');

// @desc    Add Menu Item (Manager)
// @route   POST /api/menu
// @access  Private (Manager)
const addMenuItem = async (req, res) => {
    const { name, price, category, date, mealType } = req.body;

    // User must be a manager
    if (req.user.role !== 'MANAGER') {
        return res.status(403).json({ message: 'Access denied. Managers only.' });
    }

    if (!req.user.managedEstablishment) {
        return res.status(400).json({ message: 'You are not assigned to any establishment.' });
    }

    const menuItem = await MenuItem.create({
        establishment: req.user.managedEstablishment,
        name,
        price,
        category,
        date,
        mealType
    });

    res.status(201).json(menuItem);
};

// @desc    Toggle Item Availability (Manager)
// @route   PUT /api/menu/:id/toggle
// @access  Private (Manager)
const toggleAvailability = async (req, res) => {
    const menuItem = await MenuItem.findById(req.params.id);

    if (!menuItem) {
        return res.status(404).json({ message: 'Item not found' });
    }

    // Check ownership
    // Note: req.user.managedEstablishment is an ObjectId, verify comparison
    if (menuItem.establishment.toString() !== req.user.managedEstablishment.toString()) {
        return res.status(401).json({ message: 'Not authorized to update this item' });
    }

    menuItem.isAvailable = !menuItem.isAvailable;
    await menuItem.save();

    res.status(200).json(menuItem);
};

// @desc    Get Menu (Student)
// @route   GET /api/menu
// @access  Private (Student)
const getMenu = async (req, res) => {
    const student = req.user;
    const { establishmentId, date, mealType } = req.query;

    console.log('GetMenu Request:', { establishmentId, date, mealType, student: student.email });

    let query = {};

    // If explicit establishment requested (e.g. Shop)
    if (establishmentId) {
        query.establishment = establishmentId;
    }
    // Otherwise default to joined mess for specific date/meal
    else if (student.joinedMess) {
        query.establishment = student.joinedMess;

        // Date handling for Mess
        if (date) {
            // Ensure we match the day, ignoring time might be tricky with exact Date match
            // Ideally frontend sends ISO string start/end or just YYYY-MM-DD
            // For MVP let's assume strict match or range.
            // Simplified: Require frontend to send start of day and end of day? 
            // Or just string match if stored as string? Schema says Date.
            // Let's rely on range query for the day
            const queryDate = new Date(date);
            const startOfDay = new Date(queryDate.setHours(0, 0, 0, 0));
            const endOfDay = new Date(queryDate.setHours(23, 59, 59, 999));

            query.date = {
                $gte: startOfDay,
                $lte: endOfDay
            };
        }

        if (mealType) {
            query.mealType = mealType;
        }
    } else {
        return res.status(400).json({ message: 'No establishment specified and not joined to any mess.' });
    }

    const menu = await MenuItem.find(query);
    res.status(200).json(menu);
};

// @desc    Upload Menu Excel
// @route   POST /api/menu/upload
// @access  Private (Manager)
const uploadMenu = async (req, res) => {
    console.log('Upload Request Received');
    if (!req.file) {
        console.log('No file in request');
        return res.status(400).json({ message: 'Please upload an Excel file' });
    }
    console.log('File received:', req.file.originalname, req.file.size);

    try {
        const XLSX = require('xlsx');
        const workbook = XLSX.read(req.file.buffer, { type: 'buffer', cellDates: true });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json(sheet);

        const establishmentId = req.user.managedEstablishment;

        if (!establishmentId) {
            return res.status(400).json({ message: 'Manager not assigned to establishment' });
        }

        const menuItems = [];

        for (const row of rows) {
            // Row format: { Dates: '...', Breakfast: '...', Lunch: '...', Snacks: '...', Dinner: '...' }
            const date = row['Dates'];
            // Convert Excel date if needed, but cellDates: true should handle it if formatted correctly
            // If date is missing, skip?
            if (!date) continue;

            const meals = [
                { type: 'BREAKFAST', items: row['Breakfast'] },
                { type: 'LUNCH', items: row['Lunch'] },
                { type: 'SNACKS', items: row['Snacks'] },
                { type: 'DINNER', items: row['Dinner'] }
            ];

            for (const meal of meals) {
                if (meal.items) {
                    // Split items by comma if multiple items in cell? 
                    // User said "Rice, Dal, Curry" in description.
                    // Assuming comma separated or just one string. 
                    // Let's split by comma for individual items or keep as one?
                    // "Live Service Control: Toggles dish availability... Shows large cards for each item: Rice, Dal"
                    // Better to split.
                    const distinctItems = meal.items.toString().split(',').map(i => i.trim());

                    for (const itemName of distinctItems) {
                        if (!itemName) continue;

                        menuItems.push({
                            establishment: establishmentId,
                            name: itemName,
                            price: 0, // Default
                            category: 'Daily Menu',
                            date: date,
                            mealType: meal.type,
                            isAvailable: true
                        });
                    }
                }
            }
        }

        if (menuItems.length > 0) {
            await MenuItem.insertMany(menuItems);
        }

        res.status(201).json({ message: `Uploaded ${menuItems.length} menu items`, count: menuItems.length });
    } catch (error) {
        console.error('Upload Error:', error);
        res.status(500).json({ message: 'Failed to process file', error: error.message });
    }
};

module.exports = {
    addMenuItem,
    toggleAvailability,
    getMenu,
    uploadMenu
};
