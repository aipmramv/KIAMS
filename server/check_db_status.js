const mongoose = require('mongoose');
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI;

console.log('Connecting to MongoDB Atlas...');

mongoose.connect(MONGODB_URI)
    .then(async () => {
        console.log('Connected successfully!');

        const users = await User.find({});
        console.log(`Found ${users.length} users.`);

        if (users.length > 0) {
            console.log('Users in DB:');
            users.forEach(u => console.log(`- ${u.email} (${u.role})`));
        } else {
            console.log('No users found. The server should seed one on startup.');
        }

        process.exit(0);
    })
    .catch(err => {
        console.error('Connection failed:', err);
        process.exit(1);
    });
