const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testMasterData() {
    try {
        // 1. Login
        console.log('Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'testadmin@kiams.com',
            password: 'password123'
        });
        const token = loginRes.data.token;
        console.log('Login successful. Token obtained.');

        const headers = { Authorization: `Bearer ${token}` };

        // 2. Test Master Data Endpoints
        const endpoints = [
            '/classifications',
            '/asset-groups',
            '/locations',
            '/departments',
            '/coordinators',
            '/statuses',
            '/conditions'
        ];

        console.log('\nTesting Master Data Endpoints:');
        for (const endpoint of endpoints) {
            try {
                const res = await axios.get(`${API_URL}${endpoint}`, { headers });
                console.log(`✅ GET ${endpoint}: ${res.status} OK - ${res.data.length} items found`);
            } catch (err) {
                console.error(`❌ GET ${endpoint}: FAILED - ${err.message}`);
            }
        }

    } catch (error) {
        console.error('Test failed:', error.message);
        if (error.response) {
            console.error('Response data:', error.response.data);
        }
    }
}

testMasterData();
