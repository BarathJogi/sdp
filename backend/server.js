require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// Connect Database
connectDB();

// Middleware
app.use(express.json());
app.use(cors());

// Debug Logger
app.use((req, res, next) => {
    console.log(`[REQUEST] ${req.method} ${req.url}`);
    next();
});

// Define Routes
app.get('/', (req, res) => res.send('API Running'));

const reviewRoutes = require('./routes/reviewRoutes');
app.use('/api/reviews', reviewRoutes);

const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

const establishmentRoutes = require('./routes/establishmentRoutes');
app.use('/api/establishments', establishmentRoutes);

const menuRoutes = require('./routes/menuRoutes');
const aiRoutes = require('./routes/aiRoutes');
app.use('/api/ai', aiRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
