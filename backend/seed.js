require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Establishment = require('./models/Establishment');
const MenuItem = require('./models/MenuItem');
const Review = require('./models/Review');
const connectDB = require('./config/db');

const seedData = async () => {
    try {
        await connectDB();

        console.log('Clearing Database...');
        await User.deleteMany({});
        await Establishment.deleteMany({});
        await MenuItem.deleteMany({});
        await Review.deleteMany({});

        console.log('Creating Users...');
        const admin = await User.create({
            name: 'Super Admin',
            email: 'admin@test.com',
            password: 'password123',
            role: 'SUPER_ADMIN'
        });

        const manager = await User.create({
            name: 'Mess Manager',
            email: 'manager@test.com',
            password: 'password123',
            role: 'MANAGER'
        });

        const student = await User.create({
            name: 'Student User',
            email: 'student@test.com',
            password: 'password123',
            role: 'STUDENT'
        });

        console.log('Creating Establishments...');
        const mess = await Establishment.create({
            name: 'Hostel A Mess',
            type: 'MESS',
            manager: manager._id
        });

        const shop = await Establishment.create({
            name: 'Nescafe Corner',
            type: 'SHOP'
        });

        // Link Manager to Mess
        manager.managedEstablishment = mess._id;
        await manager.save();

        console.log('Creating Menu Items...');
        // Use UTC date to ensure it falls within the query range
        const today = new Date();
        today.setUTCHours(12, 0, 0, 0);

        const item1 = await MenuItem.create({
            establishment: mess._id,
            name: 'Paneer Butter Masala',
            price: 120,
            category: 'Main Course',
            mealType: 'LUNCH',
            date: today,
            isAvailable: true
        });
        console.log('DEBUG: Created Item:', item1);

        const item2 = await MenuItem.create({
            establishment: mess._id,
            name: 'Dal Fry',
            price: 80,
            category: 'Main Course',
            mealType: 'LUNCH',
            date: today,
            isAvailable: true
        });

        console.log('Data Imported!');
        console.log('Admin: admin@test.com');
        console.log('Manager: manager@test.com');
        console.log('Student: student@test.com');
        console.log(`Mess Code: ${mess.code}`);
        console.log(`Shop Code: ${shop.code}`);

        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

seedData();
