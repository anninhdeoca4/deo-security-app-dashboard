"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { attendanceService } from "@/lib/services/attendanceService";
import { AttendanceDetail } from "@/lib/types/AttendanceDetail";
import { Loader2, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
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

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600 mr-3" />
        <span className="text-lg">Đang tải dữ liệu chấm công...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-10">
        <p className="text-red-600 font-medium text-lg">{error}</p>
        <button
          onClick={() => router.refresh()}
          className="mt-4 px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Thử lại
        </button>
      </div>
    );
  }

  if (!data) {
    return <p className="text-center py-10 text-gray-500">Không có dữ liệu</p>;
  }

  return (
    <div className="container mx-auto py-8 max-w-6xl">
      {/* Header + Nút Excel */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          Chi tiết chấm công tháng {month}/{year}
        </h1>
        <Button
          onClick={handleExportExcelDetail}
          disabled={exportLoading}
          className="bg-green-600 hover:bg-green-700 text-white font-medium shadow-lg"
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

      {/* Thông tin nhân viên */}
      <div className="bg-white shadow-sm rounded-lg p-6 mb-6 border">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-base">
          <p>
            <span className="font-semibold">Họ tên:</span> {data.fullName || "N/A"}
          </p>
          <p>
            <span className="font-semibold">Mã nhân viên:</span> {data.msht || "N/A"}
          </p>
          <p>
            <span className="font-semibold">Phòng ban:</span> {data.department || "N/A"}
          </p>
          <p>
            <span className="font-semibold">Chức vụ:</span> {data.position || "N/A"}
          </p>
          <p>
            <span className="font-semibold">Khu vực:</span> {data.location || "N/A"}
          </p>
          <p>
            <span className="font-semibold">Tháng:</span> {data.month || `${month}/${year}`}
          </p>
        </div>
      </div>

      {/* Bảng chấm công */}
      <div className="bg-white rounded-lg shadow border overflow-hidden">
        <div className="max-h-screen overflow-y-auto">
          <DataTable columns={columns} data={data.days || []} />
        </div>
      </div>
    </div>
  );
}
//HI