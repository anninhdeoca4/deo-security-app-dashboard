"use client";

import { attendanceService } from "@/lib/services/attendanceService";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import { useEffect, useState, useCallback } from "react";
import { AttendanceDetail } from "@/lib/types/AttendanceDetail";

export default function AttendanceListDetail({
  code,
  month,
  year,
}: {
  code: string;
  month: number;
  year: number;
}) {
  const [data, setData] = useState<AttendanceDetail>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Dùng useCallback để tránh tạo hàm mới mỗi lần render
  const fetchData = useCallback(async () => {
    if (!code || !month || !year) {
      setError("Missing code, month, or year");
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
      setError(err.message || "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  }, [code, month, year]);

  useEffect(() => {
    console.log("Fetching attendance for:", { code, month, year });
    fetchData();
  }, [fetchData]);

  if (loading) return <p className="text-blue-600">Loading...</p>;
  if (error) return <p className="text-red-500">Error: {error}</p>;
  if (!data) return <p>No data received from API</p>;

  return (
    <div className="container mx-auto py-10">

      <p className="text-2xl font-bold">Tên: {data.fullName || "N/A"}</p>
      <p className="text-m"><span className="font-bold">Mã nhân viên:</span> {data.empId || 0}</p>
      <p className="text-m"><span className="font-bold">Phòng ban/ mục tiêu:</span> {data.department || "N/A"}</p>
      <p className="text-m"><span className="font-bold">Chức vụ:</span> {data.position || "N/A"}</p>
      <p className="text-m"><span className="font-bold">Khu vực:</span> {data.location || "N/A"}</p>
      <p className="text-m"><span className="font-bold">Thời điểm:</span> {data.month || "N/A"}</p>




      <DataTable columns={columns} data={data.days || []} />
    </div>
  );
}