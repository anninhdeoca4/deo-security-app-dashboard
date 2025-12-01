  "use client"

  import { Button } from "@/components/ui/button"
  import { Attendance } from "@/lib/types/Attendance"
  import { ColumnDef } from "@tanstack/react-table"
  import { debug } from "console"
  import { Eye } from "lucide-react"
  import Link from "next/link"


  // This type is used to define the shape of our data.
  // You can use a Zod schema here if you want.


  export const columns: ColumnDef<Attendance>[] = [
    {
      accessorKey: "msht",
      header: "MS HT",
    },
    {
      accessorKey: "msnv",
      header: "MS NV",
    },
    {
      accessorKey: "fullName",
      header: "TÊN",
    },
    {
      accessorKey: "position",
      header: "CHỨC VỤ"
    },
    {
      accessorKey: "department",
      header: "PHÒNG BAN/MỤC TIÊU"
    },
    {
      accessorKey: "location",
      header: "KHU VỰC"
    },
    {
      accessorKey: "workdays",
      header: "NGÀY LÀM"
    },
    {
      accessorKey: "absentDays",
      header: "NGÀY NGHỈ"
    },
    {
      accessorKey: "totalHours",
      header: "GIỜ LÀM"
    },
    {
      accessorKey: "totalDaysInMonth",
      header: "NGÀY"
    },
    {
      id: "actions",
      header: "CHI TIẾT",
      cell: ({ row }) => {
        const attendance = row.original
        
        return (
          <Link href={`/detail/${attendance.msht}?month=${attendance.month}&year=${attendance.year}`}>
            <Button variant="ghost" size="sm">
              <Eye className="h-4 w-4" />
            </Button>
          </Link>
        )
      },
    }
  ]