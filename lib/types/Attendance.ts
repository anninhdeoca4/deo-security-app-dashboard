export interface Attendance {
    code: string;
    fullName: string;
    department: string;
    location: string;
    position: string;
    year: number;
    month: number;
    workdays: number;
    absentDays: number;
    totalHours: number;
    totalDaysInMonth: number;
}