// lib/axios.ts
import axios, { AxiosInstance } from 'axios';
import https from 'https';
// Tạo instance axios
const axiosInstance: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5261/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
  httpsAgent: new https.Agent({  
    rejectUnauthorized: false // CHỈ DÙNG TRONG DEV!
  })
});
export default axiosInstance;