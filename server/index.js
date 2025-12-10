const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const path = require('path');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
// Serve static files from the React client app
app.use(express.static(path.join(__dirname, '../client/dist')));

// Database Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ams';

// MongoDB Connection Options for Stable API
const clientOptions = {
    serverApi: {
        version: '1',
        strict: true,
        deprecationErrors: true,
    }
};

mongoose.connect(MONGODB_URI, clientOptions)
    .then(async () => {
        console.log('Connected to MongoDB');
        // Send a ping to confirm a successful connection
        await mongoose.connection.db.admin().command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");

        // Seed default admin user if no users exist
        try {
            const userCount = await User.countDocuments();
            if (userCount === 0) {
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash('admin123', salt);

                const adminUser = new User({
                    name: 'Admin User',
                    email: 'admin@kiams.com',
                    password: hashedPassword,
                    role: 'Admin',
                    department: 'IT',
                    status: 'Active'
                });

                await adminUser.save();
                console.log('Default admin user created: admin@kiams.com / admin123');
            }
        } catch (err) {
            console.error('Error seeding admin user:', err);
        }
    })
    .catch((err) => console.error('MongoDB connection error:', err));

// Routes
// Auth routes
app.use('/api/auth', require('./routes/auth'));

// Core routes
app.use('/api/assets', require('./routes/assets'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/users', require('./routes/users'));
app.use('/api/classifications', require('./routes/classifications'));
app.use('/api/asset-groups', require('./routes/assetGroups'));
app.use('/api/locations', require('./routes/locations'));
app.use('/api/departments', require('./routes/departments'));
app.use('/api/coordinators', require('./routes/coordinators'));
app.use('/api/movement-types', require('./routes/movementTypes'));
app.use('/api/reason-codes', require('./routes/reasonCodes'));
app.use('/api/statuses', require('./routes/statuses'));
app.use('/api/conditions', require('./routes/conditions'));
app.use('/api/audit-plans', require('./routes/auditPlans'));
app.use('/api/notification-rules', require('./routes/notificationRules'));

// Transaction routes
app.use('/api/asset-requests', require('./routes/assetRequests'));
app.use('/api/asset-transfers', require('./routes/assetTransfers'));
app.use('/api/check-in-outs', require('./routes/checkInOuts'));
app.use('/api/verifications', require('./routes/verifications'));
app.use('/api/verification-plans', require('./routes/verificationPlans'));
app.use('/api/scrap-disposals', require('./routes/scrapDisposals'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/asset-history', require('./routes/assetHistory'));

// Handle React routing, return all requests to React app
app.get(/.*/, (req, res) => {
    res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
