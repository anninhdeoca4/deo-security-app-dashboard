// services/api.ts
import axiosInstance from '@/lib/axios';
import { AxiosResponse } from 'axios';
import { ApiResponse } from '../types/ApiResponse';

class ApiService {
  async get<T>(url: string, config?: any): Promise<T> {
    const response: AxiosResponse<ApiResponse<T>> = await axiosInstance.get(url, config);
    return response.data.data; // Lấy data bên trong
  }

  async post<T>(url: string, data?: any, config?: any): Promise<T> {
    const response: AxiosResponse<ApiResponse<T>> = await axiosInstance.post(url, data, config);
    return response.data.data;
  }

  async put<T>(url: string, data?: any, config?: any): Promise<T> {
    const response: AxiosResponse<ApiResponse<T>> = await axiosInstance.put(url, data, config);
    return response.data.data;
  }

  async delete<T>(url: string, config?: any): Promise<T> {
    const response: AxiosResponse<ApiResponse<T>> = await axiosInstance.delete(url, config);
    return response.data.data;
  }
}

export const apiService = new ApiService();