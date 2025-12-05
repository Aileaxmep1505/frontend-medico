// src/api/client.ts
import axios from 'axios';

const API_BASE_URL = 'http://192.168.1.234:8000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
  },
});

export default api;
