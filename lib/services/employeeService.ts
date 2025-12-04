import { Employee } from "../types/Employee";
import { apiService } from "./api";

class EmployeeService {
  // Lấy danh sách tất cả nhân viên
  async getAllEmployees(): Promise<Employee[]> {
    return apiService.get<Employee[]>("/Employee/GetAll");
  }
}

export const employeeService = new EmployeeService();