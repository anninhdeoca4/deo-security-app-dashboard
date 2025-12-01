"use client";
import { AttendanceDayDetail } from "@/lib/types/AttendanceDetail";
import { ColumnDef } from "@tanstack/react-table";
import { MapPin, X, Loader2 } from "lucide-react";
import { useState } from "react";

// Component Modal hiển thị bản đồ OpenStreetMap
function LocationMapModal({ 
  latitude, 
  longitude, 
  onClose, 
  checkIn, 
  checkOut,
  day,
  type // "checkIn" hoặc "checkOut"
}: {
  latitude: number;
  longitude: number;
  onClose: () => void;
  checkIn?: string;
  checkOut?: string;
  day?: number;
  type: "checkIn" | "checkOut";
}) {
  const [mapLoaded, setMapLoaded] = useState(false);

  // OpenStreetMap với marker đỏ - MIỄN PHÍ, không cần API key
  const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${longitude-0.01},${latitude-0.01},${longitude+0.01},${latitude+0.01}&layer=mapnik&marker=${latitude},${longitude}`;

  return (
    <div 
      className="fixed inset-0 bg-gradient-to-br from-slate-900/60 via-slate-800/60 to-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto flex flex-col animate-in zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`relative ${type === "checkIn" ? "bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent" : "bg-gradient-to-r from-rose-500/10 via-pink-500/5 to-transparent"} p-6 border-b border-gray-100`}>
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <div className={`p-2.5 ${type === "checkIn" ? "bg-emerald-100" : "bg-rose-100"} rounded-xl`}>
                  <MapPin className={`w-5 h-5 ${type === "checkIn" ? "text-emerald-600" : "text-rose-600"}`} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    Vị trí {type === "checkIn" ? "Chấm vào" : "Chấm ra"}
                  </h3>
                  <div className="flex items-center gap-3 mt-1 text-sm text-gray-600">
                    {day && (
                      <span className="flex items-center gap-1.5 font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                        Ngày {day}
                      </span>
                    )}
                    {type === "checkIn" && checkIn && checkIn !== "-" && (
                      <span className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        Giờ vào: <span className="font-semibold text-emerald-700">{checkIn}</span>
                      </span>
                    )}
                    {type === "checkOut" && checkOut && checkOut !== "-" && (
                      <span className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                        Giờ ra: <span className="font-semibold text-rose-700">{checkOut}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <button 
              onClick={onClose} 
              className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 p-2 rounded-xl transition-all duration-200 hover:rotate-90"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Map Container */}
        <div className="relative bg-gray-50" style={{ height: '380px' }}>
          {!mapLoaded && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 z-10">
              <Loader2 className={`w-10 h-10 animate-spin ${type === "checkIn" ? "text-emerald-600" : "text-rose-600"} mb-3`} />
              <p className="text-sm text-gray-500 font-medium">Đang tải bản đồ...</p>
            </div>
          )}
          <iframe
            src={osmUrl}
            className="w-full h-full"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            onLoad={() => setMapLoaded(true)}
          />
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-gray-100 bg-gradient-to-br from-gray-50 to-white">
          <div className="flex items-center justify-between flex-wrap gap-4">
            {/* Coordinates */}
            <div className="flex items-center gap-3 px-4 py-2.5 bg-white rounded-xl border border-gray-200 shadow-sm">
              <MapPin className={`w-4 h-4 ${type === "checkIn" ? "text-emerald-600" : "text-rose-600"} flex-shrink-0`} />
              <div className="flex flex-col">
                <span className="text-xs text-gray-500 font-medium">Tọa độ GPS</span>
                <span className="text-sm font-mono font-semibold text-gray-800">
                  {latitude.toFixed(6)}, {longitude.toFixed(6)}
                </span>
              </div>
            </div>

            {/* Quick Links */}
            <div className="flex gap-3">
              <a
                href={`https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}&zoom=17`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-all duration-200 shadow-sm hover:shadow-md hover:scale-105"
              >
                <MapPin className="w-4 h-4" />
                OpenStreetMap
              </a>
              <a
                href={`https://www.google.com/maps?q=${latitude},${longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-all duration-200 shadow-sm hover:shadow-md hover:scale-105"
              >
                <MapPin className="w-4 h-4" />
                Google Maps
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Component Button xem vị trí Check In
function ViewCheckInLocationButton({ row }: { row: any }) {
  const [showMap, setShowMap] = useState(false);
  
  const latitude = row.original.checkInLatitude;
  const longitude = row.original.checkInLongtitude; // Lưu ý typo trong API
  const hasLocation = latitude && longitude && latitude !== null && longitude !== null;

  if (!hasLocation) {
    return (
      <div className="flex justify-center">
        <button
          disabled
          className="text-gray-300 cursor-not-allowed"
          title="Không có dữ liệu vị trí"
        >
          <MapPin className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex justify-center">
      <button
        onClick={() => setShowMap(true)}
        className="text-green-600 hover:text-green-800 hover:bg-green-50 p-1 rounded transition"
        title="Xem vị trí chấm vào"
      >
        <MapPin className="w-5 h-5" />
      </button>

      {showMap && (
        <LocationMapModal
          latitude={latitude}
          longitude={longitude}
          checkIn={row.original.checkIn}
          checkOut={row.original.checkOut}
          day={row.original.day}
          type="checkIn"
          onClose={() => setShowMap(false)}
        />
      )}
    </div>
  );
}

// Component Button xem vị trí Check Out
function ViewCheckOutLocationButton({ row }: { row: any }) {
  const [showMap, setShowMap] = useState(false);
  
  const latitude = row.original.checkOutLatitude;
  const longitude = row.original.checkOutLongtitude; // Lưu ý typo trong API
  const hasLocation = latitude && longitude && latitude !== null && longitude !== null;

  if (!hasLocation) {
    return (
      <div className="flex justify-center">
        <button
          disabled
          className="text-gray-300 cursor-not-allowed"
          title="Không có dữ liệu vị trí"
        >
          <MapPin className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex justify-center">
      <button
        onClick={() => setShowMap(true)}
        className="text-red-600 hover:text-red-800 hover:bg-red-50 p-1 rounded transition"
        title="Xem vị trí chấm ra"
      >
        <MapPin className="w-5 h-5" />
      </button>

      {showMap && (
        <LocationMapModal
          latitude={latitude}
          longitude={longitude}
          checkIn={row.original.checkIn}
          checkOut={row.original.checkOut}
          day={row.original.day}
          type="checkOut"
          onClose={() => setShowMap(false)}
        />
      )}
    </div>
  );
}

export const columns: ColumnDef<AttendanceDayDetail>[] = [
  {
    accessorKey: "day",
    header: () => <div className="font-semibold text-gray-700">Ngày</div>,
  },
  {
    accessorKey: "checkIn",
    header: () => <div className="font-semibold text-gray-700">Giờ Vào Ca</div>,
  },
  {
    id: "checkInLocation",
    header: () => (
      <div className="flex items-center justify-center gap-1.5 font-semibold text-gray-700">
        <MapPin className="w-4 h-4 text-emerald-600" />
        <span>Vị trí Vào</span>
      </div>
    ),
    cell: ({ row }) => <ViewCheckInLocationButton row={row} />,
  },
  {
    accessorKey: "checkOut",
    header: () => <div className="font-semibold text-gray-700">Giờ Ra Ca</div>,
  },
  {
    id: "checkOutLocation",
    header: () => (
      <div className="flex items-center justify-center gap-1.5 font-semibold text-gray-700">
        <MapPin className="w-4 h-4 text-rose-600" />
        <span>Vị trí Ra</span>
      </div>
    ),
    cell: ({ row }) => <ViewCheckOutLocationButton row={row} />,
  },
  {
    accessorKey: "hours",
    header: () => <div className="font-semibold text-gray-700">Giờ Làm</div>,
  },
  {
    accessorKey: "note",
    header: () => <div className="font-semibold text-gray-700">Ghi Chú</div>,
  },
];