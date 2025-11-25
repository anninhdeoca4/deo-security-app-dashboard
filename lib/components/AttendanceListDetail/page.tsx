"use client";

import { attendanceService } from "@/lib/services/attendanceService";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import { useEffect, useCallback, useState } from "react";
import { AttendanceDetail } from "@/lib/types/AttendanceDetail";
import { Loader2 } from "lucide-react"; // optional: icon loading đẹp hơn

export default function AttendanceListDetail({
  code,
  month,
  year,
}: {
  code: string;
  month: number;
  year: number;
}) {
  const [data, setData] = useState<AttendanceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!code || !month || !year) {
      setError("Thiếu thông tin mã nhân viên, tháng hoặc năm");
      setLoading(false);
      return;
    }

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
      console.error("Lỗi khi lấy chấm công:", err);
      setError(err?.message || "Không thể tải dữ liệu chấm công");
    } finally {
      setLoading(false);
    }
  }, [code, month, year]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Loading state đẹp hơn
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600 mr-3" />
        <span className="text-lg">Đang tải dữ liệu chấm công...</span>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="text-center py-10">
        <p className="text-red-600 font-medium text-lg">Lỗi: {error}</p>
        <button
          onClick={fetchData}
          className="mt-4 px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Thử lại
        </button>
      </div>
    );
  }

  // Không có dữ liệu
  if (!data) {
    return <p className="text-center py-10 text-gray-500">Không có dữ liệu</p>;
  }

  return (
    <div className="container mx-auto py-8 max-w-6xl">
      {/* Thông tin nhân viên */}
      <div className="bg-white shadow-sm rounded-lg p-6 mb-6 border">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">
          Chi tiết chấm công tháng {month}/{year}
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-base">
          <p><span className="font-semibold">Họ tên:</span> {data.fullName || "N/A"}</p>
          <p><span className="font-semibold">Mã nhân viên:</span> {data.msht || "N/A"}</p>
          <p><span className="font-semibold">Phòng ban:</span> {data.department || "N/A"}</p>
          <p><span className="font-semibold">Chức vụ:</span> {data.position || "N/A"}</p>
          <p><span className="font-semibold">Khu vực:</span> {data.location || "N/A"}</p>
          <p><span className="font-semibold">Tháng:</span> {data.month || `${month}/${year}`}</p>
        </div>
      </div>

      {/* Bảng chấm công - quan trọng: có scroll + sticky header */}
      <div className="bg-white rounded-lg shadow border overflow-hidden">
        <div className="max-h-screen overflow-y-auto">
          {/* Chiều cao tối đa tùy ý, ví dụ 80vh hoặc 600px */}
          <DataTable columns={columns} data={data.days || []} />
        </div>
      </div>
    </div>
  );
}