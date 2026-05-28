import axios from 'axios';
const api = axios.create({
    baseURL: 'http://localhost:5000/api', 
    headers: {
        'Content-Type': 'application/json', 
    },
    timeout: 10000, // 10 seconds max wait time
});

export default api;
