// lib/services/attendanceService.ts
import { Attendance } from "../types/Attendance";
import { AttendanceDetail } from "../types/AttendanceDetail";
import { apiService } from "./api";

class AttendanceService {
  // Lấy bảng tổng hợp
  async getAttendanceByMonthYear(month: number, year: number): Promise<Attendance[]> {
    return apiService.get<Attendance[]>(`/Attendance/monthly/${year}/${month}`);
  }

  // Lấy chi tiết 1 nhân viên
  async getAttendanceByMonthYearDetail(
    year: number,
    month: number,
    code: string
  ): Promise<AttendanceDetail> {
    return apiService.get<AttendanceDetail>(
      `/Attendance/monthly/${year}/${month}/detail/${code}`
    );
  }
  
  // TẢI FILE EXCEL – TRẢ VỀ BLOB THẬT (không còn lỗi createObjectURL)
  async exportAttendanceExcel(month: number, year: number, isSimplify: boolean): Promise<Blob> {
    const response = await apiService.get<Blob>(
      `/Attendance/monthly/export-full?month=${month}&year=${year}&isSimplify=${isSimplify}`,
      {
        responseType: "blob", // bắt buộc để nhận file
      }
    );

    // apiService.get is typed to return the Blob directly when responseType is "blob"
    return response; // ← TRẢ VỀ BLOB THẬT
  }

  async exportAttendanceDetailExcel(month: number, year: number, msnv: string): Promise<Blob> {
    const response = await apiService.get<Blob>(
      `/Attendance/monthly/export-detail/${year}/${month}/detail/${msnv}`,
      {
        responseType: "blob", // bắt buộc để nhận file
      }
    );

    // apiService.get is typed to return the Blob directly when responseType is "blob"
    return response; // ← TRẢ VỀ BLOB THẬT
  }
}

export const attendanceService = new AttendanceService();