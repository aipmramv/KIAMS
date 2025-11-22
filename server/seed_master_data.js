const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Models
const Classification = require('./models/Classification');
const Location = require('./models/Location');
const Department = require('./models/Department');
const Status = require('./models/Status');
const Condition = require('./models/Condition');
const AssetGroup = require('./models/AssetGroup');
const Coordinator = require('./models/Coordinator');

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI;

const clientOptions = {
    serverApi: {
        version: '1',
        strict: true,
        deprecationErrors: true,
    }
};

async function seedMasterData() {
    try {
        await mongoose.connect(MONGODB_URI, clientOptions);
        console.log('Connected to MongoDB');

        // 1. Classifications
        const classifications = [
            { name: 'Laptop', code: 'LPT', description: 'Portable computers' },
            { name: 'Desktop', code: 'DSK', description: 'Desktop computers' },
            { name: 'Monitor', code: 'MON', description: 'Display screens' },
            { name: 'Printer', code: 'PRT', description: 'Office printers' }
        ];
        for (const item of classifications) {
            await Classification.findOneAndUpdate({ code: item.code }, item, { upsert: true });
        }
        console.log('Classifications seeded');

        // 2. Locations
        const locations = [
            { name: 'Headquarters', code: 'HQ', address: '123 Main St', city: 'New York', country: 'USA' },
            { name: 'Branch Office A', code: 'BR-A', address: '456 Elm St', city: 'Boston', country: 'USA' }
        ];
        for (const item of locations) {
            await Location.findOneAndUpdate({ code: item.code }, item, { upsert: true });
        }
        console.log('Locations seeded');

        // 3. Departments
        const departments = [
            { name: 'Information Technology', code: 'IT' },
            { name: 'Human Resources', code: 'HR' },
            { name: 'Finance', code: 'FIN' }
        ];
        for (const item of departments) {
            await Department.findOneAndUpdate({ code: item.code }, item, { upsert: true });
        }
        console.log('Departments seeded');

        // 4. Statuses
        const statuses = [
            { name: 'Active', code: 'ACT', description: 'In use' },
            { name: 'In Stock', code: 'STK', description: 'Available for assignment' },
            { name: 'Under Repair', code: 'REP', description: 'Being repaired' },
            { name: 'Disposed', code: 'DIS', description: 'No longer in inventory' }
        ];
        for (const item of statuses) {
            await Status.findOneAndUpdate({ code: item.code }, item, { upsert: true });
        }
        console.log('Statuses seeded');

        // 5. Conditions
        const conditions = [
            { name: 'New', code: 'NEW' },
            { name: 'Good', code: 'GOOD' },
            { name: 'Fair', code: 'FAIR' },
            { name: 'Poor', code: 'POOR' }
        ];
        for (const item of conditions) {
            await Condition.findOneAndUpdate({ code: item.code }, item, { upsert: true });
        }
        console.log('Conditions seeded');

        await mongoose.disconnect();
        console.log('Seeding complete!');

    } catch (error) {
        console.error('Error seeding data:', error);
    }
}

seedMasterData();
