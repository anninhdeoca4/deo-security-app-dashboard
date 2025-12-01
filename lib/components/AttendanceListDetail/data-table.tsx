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
import { useRef, useEffect } from "react";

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

  const headerRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  // Đồng bộ scroll ngang giữa header và body
  useEffect(() => {
    const header = headerRef.current;
    const body = bodyRef.current;

    if (!header || !body) return;

    const syncScroll = (e: Event) => {
      const target = e.target as HTMLDivElement;
      if (target === body) {
        header.scrollLeft = body.scrollLeft;
      } else if (target === header) {
        body.scrollLeft = header.scrollLeft;
      }
    };

    header.addEventListener('scroll', syncScroll);
    body.addEventListener('scroll', syncScroll);

    return () => {
      header.removeEventListener('scroll', syncScroll);
      body.removeEventListener('scroll', syncScroll);
    };
  }, []);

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

  // Định nghĩa width cho từng cột để header và body đồng bộ
  const getColumnWidth = (index: number) => {
    // Bạn có thể tùy chỉnh width cho từng cột tại đây
    const widths = [
      '100px',  // Ngày
      '150px',  // Giờ Vào Ca
      '120px',  // Vị trí Vào
      '150px',  // Giờ Ra Ca
      '120px',  // Vị trí Ra
      '120px',  // Giờ Làm
      '200px',  // Ghi Chú
    ];
    return widths[index] || '150px';
  };

  return (
    <div className="rounded-2xl overflow-hidden">
      {/* Header riêng biệt - có scrollbar ẩn để đồng bộ với body */}
      <div 
        ref={headerRef}
        className="overflow-x-auto overflow-y-hidden bg-gray-50 border-b [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      >
        <Table className="table-fixed" style={{ minWidth: '100%' }}>
          <colgroup>
            {columns.map((_, index) => (
              <col key={index} style={{ width: getColumnWidth(index) }} />
            ))}
          </colgroup>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className="bg-gray-50 hover:bg-gray-50"
              >
                {headerGroup.headers.map((header, index) => (
                  <TableHead
                    key={header.id}
                    className="h-12 px-6 text-left font-semibold text-foreground border-r last:border-r-0 bg-gray-50"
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
        </Table>
      </div>

      {/* Body có scroll - ẩn scrollbar */}
      <div 
        ref={bodyRef}
        className="overflow-auto max-h-[600px] [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      >
        <Table className="table-fixed" style={{ minWidth: '100%' }}>
          <colgroup>
            {columns.map((_, index) => (
              <col key={index} style={{ width: getColumnWidth(index) }} />
            ))}
          </colgroup>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} className="hover:bg-muted/50 border-b">
                  {row.getVisibleCells().map((cell, index) => (
                    <TableCell
                      key={cell.id}
                      className="px-6 py-3.5 border-r last:border-r-0 bg-white"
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