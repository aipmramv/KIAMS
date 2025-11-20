const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ams';

mongoose.connect(MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch((err) => console.error('MongoDB connection error:', err));

// Routes
app.get('/', (req, res) => {
    res.send('K-IAMS API is running');
});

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
app.use('/api/scrap-disposals', require('./routes/scrapDisposals'));

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
