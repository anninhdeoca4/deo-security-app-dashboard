export interface AttendanceDayDetail {
    day: number;
    status: string;
    hours: number | null;
    checkIn: string | null;
    checkOut: string | null;
    note: string | null;
}

export interface AttendanceDetail {
    msht: string;
    msnv: string;   
    fullName: string;
    position: string;
    department: string;
    location: string;
    month: string;            // "11/2025"
    totalDaysInMonth: number;
    workdays: number;
    absentDays: number;
    totalHours: number;
    days: AttendanceDayDetail[];
}
