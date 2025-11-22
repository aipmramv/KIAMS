const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI;

const clientOptions = {
    serverApi: {
        version: '1',
        strict: true,
        deprecationErrors: true,
    }
};

async function createTestAdmin() {
    try {
        await mongoose.connect(MONGODB_URI, clientOptions);
        console.log('Connected to MongoDB');

        const email = 'testadmin@kiams.com';
        const password = 'password123';

        // Check if exists
        let user = await User.findOne({ email });
        if (user) {
            console.log('Test admin already exists. Updating password...');
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(password, salt);
            await user.save();
            console.log('Password updated.');
        } else {
            console.log('Creating test admin...');
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            user = new User({
                name: 'Test Admin',
                email,
                password: hashedPassword,
                role: 'Admin',
                department: 'IT',
                status: 'Active'
            });
            await user.save();
            console.log('Test admin created.');
        }

        await mongoose.disconnect();
    } catch (error) {
        console.error('Error:', error);
    }
}

createTestAdmin();
