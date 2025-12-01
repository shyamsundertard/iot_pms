"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import LoadingSpinner from "../components/LoadingSpinner";

const TempChart = dynamic(
  () => import("../components/charts/TempChart"),
  { ssr: false }
);
const HumidityChart = dynamic(
  () => import("../components/charts/HumidityChart"),
  { ssr: false }
);
const COChart = dynamic(
  () => import("../components/charts/COChart"),
  { ssr: false }
);
const PM2Chart = dynamic(
  () => import("../components/charts/PM2Chart"),
  { ssr: false }
);
const PM10Chart = dynamic(
  () => import("../components/charts/PM10Chart"),
  { ssr: false }
);

interface Item {
  timestamp: string;
  device_id: string;
  temp: number;
  hum: number;
  co_val: number;
  pm2_5: number;
  pm10: number;
}

export default function AnalyticsPage() {
  const [data, setData] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDevice, setSelectedDevice] = useState<string>("all");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/items");
        const json = await res.json();
        setData(json.items || []);
      } finally {
        setLoading(false);
      }
    }
    
    // Initial load
    load();
    
    // Set up polling every 5 seconds (matching ESP32 update frequency)
    const interval = setInterval(() => {
      load();
    }, 5000);
    
    // Cleanup interval on unmount
    return () => clearInterval(interval);
  }, []);

  // Get unique device IDs
  const devices = Array.from(new Set(data.map(item => item.device_id))).sort();
  
  // Filter data by selected device
  const filteredData = selectedDevice === "all" 
    ? data 
    : data.filter(item => item.device_id === selectedDevice);

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold">Analytics</h1>
          <span className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            Live
          </span>
        </div>
        {devices.length > 0 && (
          <select
            value={selectedDevice}
            onChange={(e) => setSelectedDevice(e.target.value)}
            className="text-sm border border-gray-300 rounded-lg px-4 py-2 bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Devices</option>
            {devices.map((device) => (
              <option key={device} value={device}>
                {device}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <TempChart data={filteredData} />
        <HumidityChart data={filteredData} />
        <COChart data={filteredData} />
        <PM2Chart data={filteredData} />
        <PM10Chart data={filteredData} />
      </div>
    </div>
  );
}
