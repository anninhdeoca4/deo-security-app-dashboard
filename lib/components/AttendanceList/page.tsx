"use client";
import { useState, useEffect } from "react";
import { attendanceService } from "@/lib/services/attendanceService";
import { columns } from "./columns";
import { DataTable } from "./data-table";
import { Attendance } from "@/lib/types/Attendance";
import { MonthYearPicker } from "../MonthYearPicker";
import { Button } from "@/components/ui/button";
import { FileSpreadsheet, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export default function AttendanceListPage() {
  const [data, setData] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);

  const [selectedMonth, setSelectedMonth] = useState(11);
  const [selectedYear, setSelectedYear] = useState(2025);

  const fetchData = async (month: number, year: number) => {
    setLoading(true);
    try {
      const result = await attendanceService.getAttendanceByMonthYear(month, year);
      setData(result);
    } catch (error: any) {
      toast.error("Không tải được dữ liệu chấm công");
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  // TẢI FILE EXCEL – ĐÃ FIX LỖI createObjectURL
  const handleExportExcel = async (isSimplify: boolean) => {
    setExportLoading(true);
    try {
      const blob: Blob = await attendanceService.exportAttendanceExcel(selectedMonth, selectedYear, isSimplify);

      // Tạo link tải về
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ChamCong_${selectedMonth.toString().padStart(2, "0")}_${selectedYear}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      toast.success("Tải file Excel thành công!");
    } catch (error: any) {
      console.error("Lỗi tải file:", error);
      if (error.message?.includes("404")) {
        toast.error("API xuất Excel chưa sẵn sàng. Liên hệ IT nhé!");
      } else {
        toast.error("Không thể tải file. Vui lòng thử lại!");
      }
    } finally {
      setExportLoading(false);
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
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Bảng chấm công nhân viên</h1>
          <p className="text-muted-foreground mt-1">
            Tháng {selectedMonth.toString().padStart(2, "0")}/{selectedYear}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <MonthYearPicker
            onDateChange={handleDateChange}
            defaultMonth={selectedMonth}
            defaultYear={selectedYear}
          />

          <Button
            onClick={() => handleExportExcel(true)}
            disabled={exportLoading || loading}
            className="bg-green-600 hover:bg-green-700 text-white font-medium shadow-lg"
            size="default"
          >
            {exportLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Đang tạo...
              </>
            ) : (
              <>
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                Tải Excel
              </>
            )}
          </Button>
          <Button
            onClick={() => handleExportExcel(false)}
            disabled={exportLoading || loading}
            className="bg-yellow-600 hover:bg-yellow-700 text-white font-medium shadow-lg"
            size="default"
          >
            {exportLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Đang tạo...
              </>
            ) : (
              <>
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                Tải Excel theo giờ
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Nội dung */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-gray-500">Đang tải dữ liệu...</p>
        </div>
      ) : data.length === 0 ? (
        <div className="text-center py-20">
          <AlertCircle className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <p className="text-lg text-gray-500">Không có dữ liệu chấm công trong tháng này</p>
        </div>
      ) : (
        <DataTable columns={columns} data={data} />
      )}
    </div>
  );
}