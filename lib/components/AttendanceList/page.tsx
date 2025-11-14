"use client";

import { useState, useEffect } from "react";
import { attendanceService } from "@/lib/services/attendanceService";
import { columns } from "./columns";
import { DataTable } from "./data-table";
import { Attendance } from "@/lib/types/Attendance";
import { MonthYearPicker } from "../MonthYearPicker";

export default function DemoPage() {
  const [data, setData] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(11);
  const [selectedYear, setSelectedYear] = useState(2025);

  const fetchData = async (month: number, year: number) => {
    setLoading(true);
    try {
      const result = await attendanceService.getAttendanceByMonthYear(month, year);
      setData(result);
      console.log('✅ Fetch attendance data thành công:', result);
    } catch (error) {
      console.error('❌ Lỗi khi fetch attendance:', error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(selectedMonth, selectedYear);
  }, []);

  const handleDateChange = (month: number, year: number) => {
    setSelectedMonth(month);
    setSelectedYear(year);
    fetchData(month, year);
  };

  return (
    <div className="container mx-auto py-10">
      <div className="mb-6">
        <MonthYearPicker 
          onDateChange={handleDateChange}
          defaultMonth={selectedMonth}
          defaultYear={selectedYear}
        />
      </div>
      
      {loading ? (
        <div className="flex justify-center items-center py-10">
          <div className="text-gray-500">Đang tải dữ liệu...</div>
        </div>
      ) : (
        <DataTable columns={columns} data={data} />
      )}
    </div>
  );
}