const axios = require('axios');
const FormData = require('form-data');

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

        // Interceptor mock
        api.interceptors.request.use(config => {
            if (config.data instanceof FormData) {
                delete config.headers['Content-Type'];
            }
            return config;
        });

        // 1. Create Property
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

        let propId;
        try {
            console.log('Creating property...');
            const res1 = await api.post('/properties/create/', payload);
            console.log('Created:', res1.data);
            propId = res1.data.id;
        } catch (err) {
            console.log('CREATE ERROR 400:', err.response.data);
            return;
        }

        // 2. Upload Image
        try {
            console.log('Uploading image to property', propId);
            const fd = new FormData();
            fd.append('images', Buffer.from('fake image data'), 'test.jpg');
            
            const res2 = await api.post('/properties/' + propId + '/images/', fd);
            console.log('Upload success:', res2.data);
        } catch (err) {
            console.log('UPLOAD ERROR 400:', err.response.data);
            return;
        }

    } catch (err) {
        console.log('Auth error:', err.message);
    }
}
run();
