import { Employee } from "../types/Employee";
import { apiService } from "./api";

export interface EmployeePayload {
  msht: string;
  msnv: string;
  startDate: string;
  leaveDate?: string | null;
  name: string;
  phone: string;
  email: string;
  position: string;
  location: string;
  department: string;
  status: number;
}

class EmployeeService {
  // Lấy danh sách tất cả nhân viên
  async getAllEmployees(): Promise<Employee[]> {
    return apiService.get<Employee[]>("/Employee/GetAll");
  }

  // Đăng ký nhân viên mới
  async registerEmployee(payload: EmployeePayload): Promise<Employee> {
    return apiService.post<Employee>("/Employee/register-employee", payload);
  }

  // Cập nhật thông tin nhân viên
  async updateEmployee(payload: EmployeePayload): Promise<Employee> {
    return apiService.put<Employee>("/Employee/update", payload);
  }

  // Xóa nhân viên theo mã số hợp đồng (msht)
  async deleteEmployee(msht: string): Promise<void> {
    return apiService.delete<void>(`/Employee/delete/${msht}`);
  }
}

export const employeeService = new EmployeeService();