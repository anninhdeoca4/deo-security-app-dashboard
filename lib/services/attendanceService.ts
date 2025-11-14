import { Attendance } from "../types/Attendance";
import { AttendanceDetail } from "../types/AttendanceDetail";
import { apiService } from "./api";

class AttendanceService {
    async getAttendanceByMonthYear(month: number, year: number): Promise<Attendance[]> {
        return apiService.get<Attendance[]>(`/Attendance/monthly/${year}/${month}`);
    }
    async getAttendanceByMonthYearDetail(year: number, month: number, code: string): Promise<AttendanceDetail> {
        console.log("Logs"+year, month, code);
        return apiService.get<AttendanceDetail>(`/Attendance/monthly/${year}/${month}/detail/${code}`)
    }
}

export const attendanceService = new AttendanceService();