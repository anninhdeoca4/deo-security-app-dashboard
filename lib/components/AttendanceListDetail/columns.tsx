"use client"

import { AttendanceDayDetail, AttendanceDetail } from "@/lib/types/AttendanceDetail"
import { ColumnDef } from "@tanstack/react-table"

// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.


export const columns: ColumnDef<AttendanceDayDetail>[] = [
  {
    accessorKey: "day",
    header: "Ngày",
    
  },
  {
    accessorKey:"checkIn",
    header: "Giờ Vào Ca"
  },
  {
    accessorKey:"checkOut",
    header: "Giờ Ra Ca"
  },
  {
    accessorKey:"hours",
    header: "Giờ Làm"
  },
  {
    accessorKey:"note",
    header: "Ghi Chú"
  },
]