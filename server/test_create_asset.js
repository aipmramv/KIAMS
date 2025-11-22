const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testCreateAsset() {
    try {
        // 1. Login
        console.log('Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'testadmin@kiams.com',
            password: 'password123'
        });
        const token = loginRes.data.token;
        const headers = { Authorization: `Bearer ${token}` };

        // 2. Fetch Master Data IDs
        console.log('Fetching master data IDs...');
        const [classRes, locRes, deptRes, statRes, condRes] = await Promise.all([
            axios.get(`${API_URL}/classifications`, { headers }),
            axios.get(`${API_URL}/locations`, { headers }),
            axios.get(`${API_URL}/departments`, { headers }),
            axios.get(`${API_URL}/statuses`, { headers }),
            axios.get(`${API_URL}/conditions`, { headers })
        ]);

        const classificationId = classRes.data[0]._id;
        const locationId = locRes.data[0]._id;
        const departmentId = deptRes.data[0]._id;
        const statusId = statRes.data[0]._id;
        const conditionId = condRes.data[0]._id;

        // 3. Create Asset
        console.log('Creating asset...');
        const assetData = {
            asset_number: 'AST-TEST-001',
            km_number: 'KM-TEST-001',
            description: 'Test Laptop via Script',
            classification: classificationId,
            location: locationId,
            department: departmentId,
            current_status: statusId,
            usable_condition: conditionId,
            purchase_value: 1500,
            ledger_quantity: 1
        };

        const createRes = await axios.post(`${API_URL}/assets`, assetData, { headers });
        console.log(`✅ Asset Created: ${createRes.status} Created`);
        console.log('Asset ID:', createRes.data._id);

    } catch (error) {
        console.error('Test failed:', error.message);
        if (error.response) {
            console.error('Response data:', error.response.data);
        }
    }
}

testCreateAsset();
