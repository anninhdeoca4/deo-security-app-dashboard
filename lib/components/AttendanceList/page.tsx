"use client";
import { useState, useEffect, useMemo } from "react";
import { attendanceService } from "@/lib/services/attendanceService";
import { columns } from "./columns";
import { DataTable } from "./data-table";
import { Attendance } from "@/lib/types/Attendance";
import { MonthYearPicker } from "../MonthYearPicker";
import { Button } from "@/components/ui/button";
import { FileSpreadsheet, AlertCircle, Search, X, Users, Clock, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";

export default function AttendanceListPage() {
  const [data, setData] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);

  const today = new Date();
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());
  
  // Search state
  const [searchTerm, setSearchTerm] = useState("");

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

  // Lọc dữ liệu theo search term
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return data;

    const searchLower = searchTerm.toLowerCase().trim();

    return data.filter((record) => {
      const msht = record.msht?.toLowerCase() || "";
      if (msht.includes(searchLower)) return true;

      const msnv = record.msnv?.toLowerCase() || "";
      if (msnv.includes(searchLower)) return true;

      const fullName = record.fullName?.toLowerCase() || "";
      if (fullName.includes(searchLower)) return true;

      const department = record.department?.toLowerCase() || "";
      if (department.includes(searchLower)) return true;

      const location = record.location?.toLowerCase() || "";
      if (location.includes(searchLower)) return true;

      const position = record.position?.toLowerCase() || "";
      if (position.includes(searchLower)) return true;

      return false;
    });
  }, [data, searchTerm]);

  // Tính toán thống kê
  const stats = useMemo(() => {
    const totalEmployees = filteredData.length;
    const totalWorkdays = filteredData.reduce((sum, record) => sum + (record.workdays || 0), 0);
    const totalHours = filteredData.reduce((sum, record) => sum + (record.totalHours || 0), 0);
    const avgWorkdays = totalEmployees > 0 ? (totalWorkdays / totalEmployees).toFixed(1) : "0";
    
    return {
      totalEmployees,
      totalWorkdays,
      totalHours: totalHours.toFixed(1),
      avgWorkdays
    };
  }, [filteredData]);

  const handleExportExcel = async (isSimplify: boolean) => {
    setExportLoading(true);
    try {
      const blob: Blob = await attendanceService.exportAttendanceExcel(selectedMonth, selectedYear, isSimplify);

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

  const handleClearSearch = () => {
    setSearchTerm("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="container mx-auto py-8 px-4 lg:px-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            {/* Title & Subtitle */}
            <div className="space-y-2">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
                Bảng chấm công nhân viên
              </h1>
              <div className="flex items-center gap-2 text-slate-600">
                <div className="h-1 w-1 rounded-full bg-blue-500"></div>
                <p className="text-lg font-medium">
                  Tháng {selectedMonth.toString().padStart(2, "0")}/{selectedYear}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3">
              <MonthYearPicker
                onDateChange={handleDateChange}
                defaultMonth={selectedMonth}
                defaultYear={selectedYear}
              />

              <Button
                onClick={() => handleExportExcel(true)}
                disabled={exportLoading || loading}
                className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 border-0"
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
                className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 border-0"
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

          {/* Stats Cards */}
          {!loading && data.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100 hover:shadow-xl transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Tổng nhân viên</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{stats.totalEmployees}</p>
                  </div>
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-lg border border-green-100 hover:shadow-xl transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Tổng ngày làm</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{stats.totalWorkdays}</p>
                  </div>
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-lg border border-purple-100 hover:shadow-xl transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Tổng giờ làm</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{stats.totalHours}h</p>
                  </div>
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                    <Clock className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Search Bar */}
        {!loading && data.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 mb-6 backdrop-blur-sm bg-white/90">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input
                type="text"
                placeholder="Tìm kiếm theo tên, mã nhân viên, phòng ban, chức vụ, khu vực..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 pr-12 py-6 text-base bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-xl transition-all duration-300"
              />
              {searchTerm && (
                <button
                  onClick={handleClearSearch}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors duration-200 hover:bg-slate-100 rounded-full p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
            {searchTerm && (
              <div className="mt-4 flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse"></div>
                <p className="text-sm text-slate-600">
                  Tìm thấy <span className="font-bold text-blue-600 text-base">{filteredData.length}</span> kết quả
                  {` trong tổng số ${data.length} nhân viên`}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-20">
            <div className="flex flex-col items-center justify-center">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-blue-200 rounded-full"></div>
                <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin absolute top-0"></div>
              </div>
              <p className="text-slate-600 mt-6 text-lg font-medium">Đang tải dữ liệu...</p>
            </div>
          </div>
        ) : data.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-20">
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-10 h-10 text-slate-400" />
              </div>
              <p className="text-xl font-semibold text-slate-700 mb-2">Không có dữ liệu</p>
              <p className="text-slate-500">Không có dữ liệu chấm công trong tháng này</p>
            </div>
          </div>
        ) : filteredData.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-20">
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="w-10 h-10 text-blue-400" />
              </div>
              <p className="text-xl font-semibold text-slate-700 mb-2">
                Không tìm thấy kết quả nào
              </p>
              <p className="text-slate-500 mb-6">
                Không tìm thấy kết quả nào cho "<span className="font-medium text-slate-700">{searchTerm}</span>"
              </p>
              <p className="text-sm text-slate-400 mb-6">
                Thử tìm kiếm với từ khóa khác hoặc kiểm tra lại chính tả
              </p>
              <button
                onClick={handleClearSearch}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 font-medium shadow-lg hover:shadow-xl"
              >
                Xóa tìm kiếm
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden backdrop-blur-sm bg-white/90">
            <DataTable columns={columns} data={filteredData} />
          </div>
        )}
      </div>
    </div>
  );
}