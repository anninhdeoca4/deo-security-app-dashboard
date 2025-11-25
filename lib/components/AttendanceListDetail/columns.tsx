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
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex justify-between items-center p-4 border-b">
          <div>
            <h3 className="text-lg font-semibold">
              Vị trí {type === "checkIn" ? "Chấm vào" : "Chấm ra"}
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {day && `Ngày ${day}`}
              {type === "checkIn" && checkIn && checkIn !== "-" && ` | Giờ vào: ${checkIn}`}
              {type === "checkOut" && checkOut && checkOut !== "-" && ` | Giờ ra: ${checkOut}`}
            </p>
          </div>
          <button 
            onClick={onClose} 
            className="text-gray-500 hover:text-gray-700 p-1 hover:bg-gray-100 rounded transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 relative">
          {!mapLoaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          )}
          <iframe
            src={osmUrl}
            className="w-full h-full min-h-[400px]"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            onLoad={() => setMapLoaded(true)}
          />
        </div>

        <div className="p-4 border-t bg-gray-50">
          <div className="flex items-center justify-between text-sm flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <span className="text-gray-700">
                Tọa độ: {latitude.toFixed(6)}, {longitude.toFixed(6)}
              </span>
            </div>
            <div className="flex gap-2">
              <a
                href={`https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}&zoom=17`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                Mở OpenStreetMap →
              </a>
              <span className="text-gray-400">|</span>
              <a
                href={`https://www.google.com/maps?q=${latitude},${longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-green-600 hover:text-green-800 font-medium"
              >
                Google Maps →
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
    header: "Ngày",
  },
  {
    accessorKey: "checkIn",
    header: "Giờ Vào Ca",
  },
  {
    id: "checkInLocation",
    header: () => <div className="text-center">Vị trí Vào</div>,
    cell: ({ row }) => <ViewCheckInLocationButton row={row} />,
  },
  {
    accessorKey: "checkOut",
    header: "Giờ Ra Ca",
  },
  {
    id: "checkOutLocation",
    header: () => <div className="text-center">Vị trí Ra</div>,
    cell: ({ row }) => <ViewCheckOutLocationButton row={row} />,
  },
  {
    accessorKey: "hours",
    header: "Giờ Làm",
  },
  {
    accessorKey: "note",
    header: "Ghi Chú",
  },
];