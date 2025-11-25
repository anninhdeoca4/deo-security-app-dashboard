"use client";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  stickyColumns?: number; // Số cột muốn sticky từ trái qua
}

export function DataTable<TData, TValue>({
  columns,
  data,
  stickyColumns = 0, // Mặc định không sticky cột nào
}: DataTableProps<TData, TValue>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const displayValue = (value: any) =>
    value === null || value === undefined || value === "" ? "-" : value;

  // Tính toán left position cho mỗi sticky column
  const getStickyStyle = (index: number) => {
    if (index >= stickyColumns) return {};
    
    // Tính tổng width của các cột trước đó
    let leftPosition = 0;
    for (let i = 0; i < index; i++) {
      // Giả sử mỗi cột rộng khoảng 150px, bạn có thể tùy chỉnh
      leftPosition += 150;
    }

    return {
      position: "sticky" as const,
      left: leftPosition,
      zIndex: index === 0 ? 20 : 15, // Cột đầu có z-index cao hơn
      backgroundColor: "white",
      boxShadow: "2px 0 4px rgba(0,0,0,0.1)", // Thêm shadow cho đẹp
    };
  };

  const getStickyHeaderStyle = (index: number) => {
    if (index < stickyColumns) {
      // Cột sticky: phải sticky cả top và left
      let leftPosition = 0;
      for (let i = 0; i < index; i++) {
        leftPosition += 150;
      }
      return {
        position: "sticky" as const,
        top: 0,
        left: leftPosition,
        zIndex: 30, // Cao nhất để nằm trên tất cả
        backgroundColor: "rgb(249 250 251)",
        boxShadow: "2px 0 4px rgba(0,0,0,0.1)",
      };
    }
    // Header thông thường: chỉ sticky top
    return {
      position: "sticky" as const,
      top: 0,
      zIndex: 10,
      backgroundColor: "rgb(249 250 251)",
    };
  };

  return (
    <div className="rounded-lg border bg-white shadow-sm">
      <div className="relative overflow-auto max-h-[70vh]">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className="border-b bg-gray-50 hover:bg-gray-50"
              >
                {headerGroup.headers.map((header, index) => (
                  <TableHead
                    key={header.id}
                    className="h-12 px-6 text-left font-semibold text-foreground border-r last:border-r-0"
                    style={getStickyHeaderStyle(index)}
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} className="hover:bg-muted/50 border-b">
                  {row.getVisibleCells().map((cell, index) => (
                    <TableCell
                      key={cell.id}
                      className="px-6 py-3.5 border-r last:border-r-0"
                      style={getStickyStyle(index)}
                    >
                      {displayValue(
                        flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-32 text-center text-muted-foreground"
                >
                  Không có dữ liệu chấm công
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}