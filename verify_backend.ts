import fetch from 'node-fetch';

const BASE_URL = 'http://127.0.0.1:3000';
let AUTH_TOKEN = '';

async function runVerification() {
    console.log('🚀 Starting Backend Verification...\n');

    try {
        // 1. Health Check
        console.log('1️⃣  Checking Health...');
        const healthRes = await fetch(`${BASE_URL}/health`);
        const health = await healthRes.json();
        if (health.status !== 'ok') {
            console.error('Health Check Response:', JSON.stringify(health, null, 2));
            throw new Error('Health check failed');
        }
        console.log('✅ Health Check Passed\n');

        // 2. Register User
        console.log('2️⃣  Registering User...');
        const randomEmail = `test_${Date.now()}@example.com`;
        const registerRes = await fetch(`${BASE_URL}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: randomEmail,
                phone: `+92300${Math.floor(Math.random() * 10000000)}`,
                password: 'password123',
                name: 'Test User',
                user_type: 'SELLER'
            })
        });
        const registerData = await registerRes.json();
        if (!registerData.token) throw new Error('Registration failed: ' + JSON.stringify(registerData));
        AUTH_TOKEN = registerData.token;
        console.log('✅ Registration Passed (Token received)\n');

        // 3. Login User (Verify Token works)
        console.log('3️⃣  Verifying Login...');
        const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: randomEmail,
                password: 'password123'
            })
        });
        const loginData = await loginRes.json();
        if (!loginData.token) throw new Error('Login failed');
        console.log('✅ Login Passed\n');

        // 4. Create Property (With Location)
        console.log('4️⃣  Creating Property (PostGIS)...');
        const propertyRes = await fetch(`${BASE_URL}/api/properties`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${AUTH_TOKEN}`
            },
            body: JSON.stringify({
                title: 'Luxury Apartment in Lahore',
                description: 'Beautiful view',
                price: 50000000,
                area_sqft: 2500,
                bedrooms: 3,
                bathrooms: 3,
                lat: 31.5204, // Lahore logic
                lng: 74.3587,
                address: 'Gulberg III',
                city: 'Lahore',
                province: 'Punjab'
            })
        });
        const propertyData = await propertyRes.json();
        if (!propertyData[0]?.id) throw new Error('Property creation failed: ' + JSON.stringify(propertyData));
        console.log('✅ Property Created (ID: ' + propertyData[0].id + ')\n');

        // 5. Geo-Spatial Search
        console.log('5️⃣  Testing Geo-Search (Radius)...');
        // Search within 10km of the created property
        const searchRes = await fetch(`${BASE_URL}/api/properties/search?lat=31.52&lng=74.35&radius=10`);
        const searchData = await searchRes.json();
        if (!searchData.length || searchData.length === 0) throw new Error('Geo-search returned no results');
        console.log(`✅ Geo-Search Passed (Found ${searchData.length} properties within radius)\n`);

        console.log('🎉 ALL SYSTEMS GO! Backend is fully functional according to guide requirements.');

    } catch (error: any) {
        console.error('❌ VERIFICATION FAILED:', error.message);
        process.exit(1);
    }
}

runVerification();
