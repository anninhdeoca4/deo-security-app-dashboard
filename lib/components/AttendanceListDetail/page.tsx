"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { attendanceService } from "@/lib/services/attendanceService";
import { AttendanceDetail } from "@/lib/types/AttendanceDetail";
import { Loader2, FileSpreadsheet, Search, X, User, Building2, MapPin, Briefcase, Calendar, TrendingUp, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { columns } from "./columns";
import { DataTable } from "./data-table";

interface AttendanceListDetailProps {
  code?: string;
  month?: number;
  year?: number;
}

export default function Page({ 
  code: propCode, 
  month: propMonth, 
  year: propYear 
}: AttendanceListDetailProps = {}) {
  const router = useRouter();

  const [code, setCode] = useState<string>("");
  const [month, setMonth] = useState<number>(0);
  const [year, setYear] = useState<number>(0);
  const [data, setData] = useState<AttendanceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exportLoading, setExportLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Lấy param từ props hoặc URL
  useEffect(() => {
    try {
      // Ưu tiên props trước
      if (propCode && propMonth && propYear) {
        setCode(propCode);
        setMonth(propMonth);
        setYear(propYear);
        return;
      }

      // Fallback: lấy từ URL
      const url = new URL(window.location.href);
      const pathSegments = url.pathname.split("/").filter(Boolean);
      const mshtFromPath = pathSegments[1]; // /detail/DC3456
      const monthParam = url.searchParams.get("month");
      const yearParam = url.searchParams.get("year");

      if (!mshtFromPath || !monthParam || !yearParam) {
        setError("Thiếu thông tin mã nhân viên, tháng hoặc năm");
        setLoading(false);
        return;
      }

      setCode(mshtFromPath);
      setMonth(Number(monthParam));
      setYear(Number(yearParam));
    } catch (err) {
      console.error(err);
      setError("URL không hợp lệ");
      setLoading(false);
    }
  }, [propCode, propMonth, propYear]);

  // Fetch dữ liệu
  useEffect(() => {
    if (!code || !month || !year) return;

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await attendanceService.getAttendanceByMonthYearDetail(
          year,
          month,
          code
        );
        setData(res);
      } catch (err: any) {
        console.error(err);
        setError(err?.message || "Không thể tải dữ liệu chấm công");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [code, month, year]);

  // Lọc dữ liệu theo search term
  const filteredDays = useMemo(() => {
    if (!data || !data.days) return [];
    if (!searchTerm.trim()) return data.days;

    const searchLower = searchTerm.toLowerCase().trim();
    
    return data.days.filter((day: any) => {
      const dayStr = day.day?.toString() || "";
      if (dayStr.includes(searchLower)) return true;

      const dayOfWeek = day.dayOfWeek?.toLowerCase() || "";
      if (dayOfWeek.includes(searchLower)) return true;

      const status = day.status?.toLowerCase() || "";
      if (status.includes(searchLower)) return true;

      const checkIn = day.checkIn?.toLowerCase() || "";
      if (checkIn.includes(searchLower)) return true;

      const checkOut = day.checkOut?.toLowerCase() || "";
      if (checkOut.includes(searchLower)) return true;

      const note = day.note?.toLowerCase() || "";
      if (note.includes(searchLower)) return true;

      return false;
    });
  }, [data, searchTerm]);

  // Tính toán thống kê - FIX: Sử dụng d.hours thay vì d.workHours
  const stats = useMemo(() => {
    if (!data || !data.days) return null;
    
    const totalDays = data.days.length;
    // Đếm ngày có giờ làm (hours > 0 và không null)
    const workDays = data.days.filter((d: any) => d.hours && d.hours > 0).length;
    const absentDays = totalDays - workDays;
    // Tổng giờ làm từ field hours
    const totalHours = data.days.reduce((sum: number, d: any) => sum + (d.hours || 0), 0);
    
    return {
      totalDays,
      workDays,
      absentDays,
      totalHours: totalHours.toFixed(1)
    };
  }, [data]);

  // Nút tải Excel
  const handleExportExcelDetail = async () => {
    if (!code || !month || !year) return;

    setExportLoading(true);
    try {
      const blob = await attendanceService.exportAttendanceDetailExcel(
        month,
        year,
        code
      );
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ChamCong_${code}_${month
        .toString()
        .padStart(2, "0")}_${year}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Tải file Excel chi tiết thành công!");
    } catch (err) {
      console.error(err);
      toast.error("Không thể tải file. Vui lòng thử lại!");
    } finally {
      setExportLoading(false);
    }
  };

  const handleClearSearch = () => {
    setSearchTerm("");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-20">
          <div className="flex flex-col items-center justify-center">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-blue-200 rounded-full"></div>
              <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin absolute top-0"></div>
            </div>
            <p className="text-slate-600 mt-6 text-lg font-medium">Đang tải dữ liệu chấm công...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg border border-red-200 p-12 max-w-md text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <X className="w-8 h-8 text-red-600" />
          </div>
          <p className="text-red-600 font-semibold text-xl mb-4">{error}</p>
          <button
            onClick={() => router.refresh()}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 font-medium shadow-lg"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <p className="text-slate-500 text-lg">Không có dữ liệu</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="container mx-auto py-8 px-4 lg:px-8 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
                Chi tiết chấm công
              </h1>
              <div className="flex items-center gap-2 text-slate-600">
                <div className="h-1 w-1 rounded-full bg-blue-500"></div>
                <p className="text-lg font-medium">
                  Tháng {month.toString().padStart(2, "0")}/{year}
                </p>
              </div>
            </div>

            <Button
              onClick={handleExportExcelDetail}
              disabled={exportLoading}
              className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 border-0"
            >
              {exportLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Đang tạo...
                </>
              ) : (
                <>
                  <FileSpreadsheet className="w-4 h-4 mr-2" />
                  Tải Excel chi tiết
                </>
              )}
            </Button>
          </div>

          {/* Stats Cards */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100 hover:shadow-xl transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Tổng số ngày</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{stats.totalDays}</p>
                  </div>
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-lg border border-green-100 hover:shadow-xl transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Ngày làm việc</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{stats.workDays}</p>
                  </div>
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-lg border border-red-100 hover:shadow-xl transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Ngày nghỉ</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{stats.absentDays}</p>
                  </div>
                  <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-500 rounded-xl flex items-center justify-center">
                    <X className="w-6 h-6 text-white" />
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

        {/* Thông tin nhân viên */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 mb-6 backdrop-blur-sm bg-white/90">
          <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <User className="w-5 h-5 text-blue-600" />
            Thông tin nhân viên
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <User className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">Họ tên</p>
                <p className="text-sm font-semibold text-slate-900">{data.fullName || "N/A"}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Briefcase className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">Mã nhân viên</p>
                <p className="text-sm font-semibold text-slate-900">{data.msht || "N/A"}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Building2 className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">Phòng ban</p>
                <p className="text-sm font-semibold text-slate-900">{data.department || "N/A"}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
              <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Briefcase className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">Chức vụ</p>
                <p className="text-sm font-semibold text-slate-900">{data.position || "N/A"}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
              <div className="w-10 h-10 bg-rose-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <MapPin className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">Khu vực</p>
                <p className="text-sm font-semibold text-slate-900">{data.location || "N/A"}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
              <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Calendar className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">Tháng</p>
                <p className="text-sm font-semibold text-slate-900">{data.month || `${month}/${year}`}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        {data.days && data.days.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 mb-6 backdrop-blur-sm bg-white/90">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input
                type="text"
                placeholder="Tìm kiếm theo ngày, trạng thái, giờ vào/ra, ghi chú..."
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
                  Tìm thấy <span className="font-bold text-blue-600 text-base">{filteredDays.length}</span> kết quả
                  {` trong tổng số ${data.days.length} ngày`}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Bảng chấm công */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden backdrop-blur-sm bg-white/90">
          {filteredDays.length > 0 ? (
            <div className="max-h-screen overflow-y-auto">
              <DataTable columns={columns} data={filteredDays} />
            </div>
          ) : searchTerm ? (
            <div className="p-20 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="w-10 h-10 text-blue-400" />
              </div>
              <p className="text-xl font-semibold text-slate-700 mb-2">
                Không tìm thấy kết quả nào
              </p>
              <p className="text-slate-500 mb-6">
                Không tìm thấy kết quả nào cho "<span className="font-medium text-slate-700">{searchTerm}</span>"
              </p>
              <button
                onClick={handleClearSearch}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 font-medium shadow-lg hover:shadow-xl"
              >
                Xóa tìm kiếm
              </button>
            </div>
          ) : (
            <div className="p-20 text-center">
              <p className="text-slate-500">Không có dữ liệu chấm công</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}