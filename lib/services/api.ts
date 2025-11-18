// services/api.ts
import axiosInstance from '@/lib/axios';
import { AxiosResponse } from 'axios';
import { ApiResponse } from '../types/ApiResponse';

class ApiService {
  async get<T>(url: string, config?: any): Promise<T> {
    const response: AxiosResponse<ApiResponse<T> | Blob> = await axiosInstance.get(url, config);

    // QUAN TRỌNG NHẤT: Nếu là tải file (responseType: "blob") → trả thẳng response.data (là Blob)
    if (config?.responseType === 'blob') {
      return response.data as T;
    }

    // Các API bình thường → trả data bên trong wrapper
    return (response.data as ApiResponse<T>).data;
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