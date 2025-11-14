"use client"

import AttendanceListDetail from "@/lib/components/AttendanceListDetail/page"
import { useParams, useSearchParams } from "next/navigation"

export default function Page() {
  const params = useParams()
  const searchParams = useSearchParams()

  const code = params.code as string
  const month = Number(searchParams.get("month"))
  const year = Number(searchParams.get("year"))

  return (
    <div>
      <AttendanceListDetail 
        code={code}
        month={month}
        year={year}
      />
    </div>
  )
}
