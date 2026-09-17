const axios = require('axios');
const FormData = require('form-data');

async function run() {
    const api = axios.create({
        baseURL: 'http://httpbin.org',
        headers: {
            'Content-Type': 'application/json'
        }
    });

    api.interceptors.request.use(config => {
        if (config.data instanceof FormData) {
            if (typeof config.headers.delete === 'function') {
                config.headers.delete('Content-Type');
            } else {
                delete config.headers['Content-Type'];
            }
        }
        return config;
    });

    const fd = new FormData();
    fd.append('test', 'data');
    
    try {
        const res = await api.post('/post', fd);
        console.log(res.data.headers['Content-Type']);
    } catch (e) {
        console.log(e.message);
    }
}
run();
