const Establishment = require('../models/Establishment');
const User = require('../models/User');

// @desc    Create new mess/shop
// @route   POST /api/establishments
// @access  Private (Admin only)
const createEstablishment = async (req, res) => {
    const { name, type, managerId } = req.body;

    const establishment = await Establishment.create({
        name,
        type,
        manager: managerId
    });

    if (managerId) {
        // Link manager to establishment
        const manager = await User.findById(managerId);
        if (manager) {
            manager.managedEstablishment = establishment._id;
            await manager.save();
        }
    }

    res.status(201).json(establishment);
};

// @desc    Get all establishments
// @route   GET /api/establishments
// @access  Public
const getEstablishments = async (req, res) => {
    const establishments = await Establishment.find().populate('manager', 'name email');
    res.status(200).json(establishments);
};

// @desc    Join a Mess (Student)
// @route   POST /api/establishments/join
// @access  Private (Student)
const joinMess = async (req, res) => {
    const { code } = req.body;
    const studentId = req.user.id;

    const mess = await Establishment.findOne({ code, type: 'MESS' });

    if (!mess) {
        return res.status(404).json({ message: 'Invalid Mess Code' });
    }

    // Check if student already joined a mess (One Mess Policy)
    const student = await User.findById(studentId);
    if (student.joinedMess) {
        // Optional: Allow switching? For MVP, maybe we say they can only have one. 
        // But let's allow overwrite for now or block it. 
        // User Constraint: "One Mess Policy: A student can strictly join only ONE Mess"
        // I'll allow overwrite or return error. Let's return error to be strict.
        if (student.joinedMess.toString() !== mess._id.toString()) {
            return res.status(400).json({ message: 'You have already joined a mess. Please leave your current mess first.' });
        }
    }

    // Add student to mess subscribers if not already
    if (!mess.subscribers.includes(studentId)) {
        mess.subscribers.push(studentId);
        await mess.save();
    }

    // Update student profile
    student.joinedMess = mess._id;
    await student.save();

    res.status(200).json({ message: `Successfully joined ${mess.name}`, mess });
};

// @desc    Follow a Shop
// @route   POST /api/establishments/follow
// @access  Private (Student)
const followShop = async (req, res) => {
    const { code } = req.body;
    const studentId = req.user.id;

    const shop = await Establishment.findOne({ code, type: 'SHOP' });

    if (!shop) {
        return res.status(404).json({ message: 'Invalid Shop Code' });
    }

    const student = await User.findById(studentId);

    // Check if already following
    if (student.followedShops.includes(shop._id)) {
        return res.status(400).json({ message: 'Already following this shop' });
    }

    // Add student to shop subscribers
    if (!shop.subscribers.includes(studentId)) {
        shop.subscribers.push(studentId);
        await shop.save();
    }

    // Update student
    student.followedShops.push(shop._id);
    await student.save();

    res.status(200).json({ message: `Successfully followed ${shop.name}`, shop });
};

module.exports = {
    createEstablishment,
    getEstablishments,
    joinMess,
    followShop
};
