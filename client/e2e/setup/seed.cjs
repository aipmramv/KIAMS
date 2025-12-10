// setup-env.js
const axios = require('axios');

async function setup() {
    console.log('Starting Setup...');

    const API_URL = 'http://localhost:5001/api';

    // 1. Login as Admin
    let token;
    try {
        const res = await axios.post(`${API_URL}/auth/login`, {
            email: 'admin@kiams.com',
            password: 'admin123'
        });
        token = res.data.token;
        console.log('Admin logged in successfully.');
    } catch (e) {
        console.error('Failed to login as admin:', e.message);
        process.exit(1);
    }

    const headers = { 'x-auth-token': token };

    // Helper generic create
    const createIfMissing = async (endpoint, data, nameKey = 'name') => {
        try {
            const list = await axios.get(`${API_URL}/${endpoint}`, { headers });
            if (!list.data.find(x => x[nameKey] === data[nameKey])) {
                await axios.post(`${API_URL}/${endpoint}`, data, { headers });
                console.log(`Created ${endpoint}: ${data[nameKey]}`);
            }
        } catch (e) {
            console.log(`Error creating ${endpoint} ${data[nameKey]}: ${e.message}`);
        }
    };

    // 2. Master Data
    await createIfMissing('departments', { name: 'IT', code: 'IT' });
    await createIfMissing('locations', { name: 'Server Room', code: 'SRV' });
    await createIfMissing('classifications', { name: 'Electronics', code: 'ELEC' });
    await createIfMissing('asset-groups', { name: 'Laptops', code: 'LAP' });
    await createIfMissing('statuses', { name: 'In Stock', code: 'STK' });
    await createIfMissing('statuses', { name: 'In Use', code: 'USE' });
    await createIfMissing('conditions', { name: 'New', code: 'NEW' });
    await createIfMissing('conditions', { name: 'Good', code: 'GOOD' });

    // 3. Create Users (SPOC, User)
    const users = [
        { name: 'SPOC User', email: 'spoc@kiams.com', password: 'spoc123', role: 'SPOC', department: 'IT' },
        { name: 'Normal User', email: 'user@kiams.com', password: 'user123', role: 'User', department: 'IT' }
    ];

    for (const u of users) {
        try {
            await axios.post(`${API_URL}/users`, u, { headers });
            console.log(`Created User: ${u.email}`);
        } catch (e) {
            // ignore exists
        }
    }

    console.log('Setup Complete.');
}

setup();
