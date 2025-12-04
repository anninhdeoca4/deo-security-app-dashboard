"use client"

import { Employee } from "@/lib/types/Employee"
import { ColumnDef } from "@tanstack/react-table"

export const columns: ColumnDef<Employee>[] = [
  {
    accessorKey: "msht",
    header: "MS HT",
  },
  {
    accessorKey: "msnv",
    header: "MS NV",
  },
  {
    accessorKey: "name",
    header: "TÊN",
  },
  {
    accessorKey: "phone",
    header: "SỐ ĐIỆN THOẠI",
  },
  {
    accessorKey: "email",
    header: "EMAIL",
  },
  {
    accessorKey: "position",
    header: "CHỨC VỤ"
  },
  {
    accessorKey: "department",
    header: "PHÒNG BAN"
  },
  {
    accessorKey: "location",
    header: "KHU VỰC"
  },
  {
    accessorKey: "startDate",
    header: "NGÀY BẮT ĐẦU",
    cell: ({ row }) => {
      const date = row.getValue("startDate") as string;
      if (date === "0001-01-01" || !date) {
        return <span className="text-slate-400">-</span>;
      }
      return date;
    },
  },
  {
    accessorKey: "leaveDate",
    header: "NGÀY NGHỈ VIỆC",
    cell: ({ row }) => {
      const date = row.getValue("leaveDate") as string | null;
      if (!date) {
        return <span className="text-slate-400">-</span>;
      }
      return date;
    },
  },
  {
    accessorKey: "status",
    header: "TRẠNG THÁI",
    cell: ({ row }) => {
      const status = row.getValue("status") as number;
      return (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          status === 1 
            ? "bg-green-100 text-green-700" 
            : "bg-red-100 text-red-700"
        }`}>
          {status === 1 ? "Đang làm việc" : "Đã nghỉ"}
        </span>
      );
    },
  },
]

