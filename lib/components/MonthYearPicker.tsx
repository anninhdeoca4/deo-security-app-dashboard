"use client";

import { useState } from "react";
import { Calendar } from "lucide-react";

interface MonthYearPickerProps {
  onDateChange: (month: number, year: number) => void;
  defaultMonth?: number;
  defaultYear?: number;
}

export function MonthYearPicker({ 
  onDateChange, 
  defaultMonth = new Date().getMonth() + 1,
  defaultYear = new Date().getFullYear()
}: MonthYearPickerProps) {
  const [selectedMonth, setSelectedMonth] = useState(defaultMonth);
  const [selectedYear, setSelectedYear] = useState(defaultYear);

  const months = [
    { value: 1, label: "Tháng 1" },
    { value: 2, label: "Tháng 2" },
    { value: 3, label: "Tháng 3" },
    { value: 4, label: "Tháng 4" },
    { value: 5, label: "Tháng 5" },
    { value: 6, label: "Tháng 6" },
    { value: 7, label: "Tháng 7" },
    { value: 8, label: "Tháng 8" },
    { value: 9, label: "Tháng 9" },
    { value: 10, label: "Tháng 10" },
    { value: 11, label: "Tháng 11" },
    { value: 12, label: "Tháng 12" },
  ];

  // Tạo danh sách năm (5 năm trước đến 5 năm sau)
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 11 }, (_, i) => currentYear - 5 + i);

  const handleMonthChange = (month: number) => {
    setSelectedMonth(month);
    onDateChange(month, selectedYear);
  };

  const handleYearChange = (year: number) => {
    setSelectedYear(year);
    onDateChange(selectedMonth, year);
  };

  return (
    <div className="flex items-center gap-3 p-4 bg-white rounded-lg border shadow-sm">
      <Calendar className="h-5 w-5 text-gray-500" />
      
      <div className="flex items-center gap-2">
        <label htmlFor="month-select" className="text-sm font-medium text-gray-700">
          Tháng:
        </label>
        <select
          id="month-select"
          value={selectedMonth}
          onChange={(e) => handleMonthChange(Number(e.target.value))}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {months.map((month) => (
            <option key={month.value} value={month.value}>
              {month.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="year-select" className="text-sm font-medium text-gray-700">
          Năm:
        </label>
        <select
          id="year-select"
          value={selectedYear}
          onChange={(e) => handleYearChange(Number(e.target.value))}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {years.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}