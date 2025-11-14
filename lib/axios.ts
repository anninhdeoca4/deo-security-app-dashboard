// lib/axios.ts
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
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

// Request Interceptor
// axiosInstance.interceptors.request.use(
//   (config) => {
//     // Thêm token vào header nếu có
//     const token = localStorage.getItem('token');
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }
//     return config;
//   },
//   (error) => {
//     return Promise.reject(error);
//   }
// );

// // Response Interceptor
// axiosInstance.interceptors.response.use(
//   (response: AxiosResponse) => {
//     return response;
//   },
//   (error) => {
//     // Xử lý lỗi 401 - Chuyển về trang login
//     if (error.response?.status === 401) {
//       localStorage.removeItem('token');
//       window.location.href = '/login';
//     }
//     return Promise.reject(error);
//   }

export default axiosInstance;