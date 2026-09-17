const axios = require('axios');
const FormData = require('form-data');

const instance = axios.create({
    headers: { 'Content-Type': 'application/json' }
});

const fd = new FormData();
fd.append('test', '123');

console.log('Sending with undefined:');
const req1 = instance.post('http://httpbin.org/post', fd, { headers: { 'Content-Type': undefined } });

req1.then(res => console.log(res.data.headers['Content-Type']));
