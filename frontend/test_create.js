const axios = require('axios');

async function run() {
    try {
        const loginRes = await axios.post('http://127.0.0.1:8000/api/auth/login/', {
            username: 'testlandlord',
            password: 'password123'
        });
        const token = loginRes.data.access;

        const api = axios.create({
            baseURL: 'http://127.0.0.1:8000/api',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            }
        });

        const payload = {
            title: 'Test prop',
            description: 'Test desc',
            rent_price: 45000,
            distance_km: 1.5,
            location: 'Test location',
            beds: 2,
            baths: 1,
            has_wifi: true,
            has_parking: false,
            has_water: false
        };

        console.log('Creating property...');
        const res1 = await api.post('/properties/create/', payload);
        console.log('Created!', res1.status);
    } catch (err) {
        if (err.response) {
            console.log('ERROR STATUS:', err.response.status);
            console.log('ERROR DATA:', err.response.data);
        } else {
            console.log('ERROR:', err.message);
        }
    }
}
run();
