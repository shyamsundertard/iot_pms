"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useMemo } from "react";
import LoadingSpinner from "@/app/components/LoadingSpinner";
import SensorCard from "@/app/components/SensorCard";
import AlertCard from "@/app/components/AlertCard";
import ProtectedRoute from "@/components/ProtectedRoute";
import { isDeviceLive, getLatestDataByDevice } from "@/lib/deviceUtils";

const TempChart = dynamic(() => import("./components/charts/TempChart"), { ssr: false });
const HumidityChart = dynamic(() => import("./components/charts/HumidityChart"), { ssr: false });
const COChart = dynamic(() => import("./components/charts/COChart"), { ssr: false });
const PM2Chart = dynamic(() => import("./components/charts/PM2Chart"), { ssr: false });
const PM10Chart = dynamic(() => import("./components/charts/PM10Chart"), { ssr: false });

interface Item {
  timestamp: string;
  device_id: string;
  temp: number;
  hum: number;
  co_val: number;
  pm2_5: number;
  pm10: number;
}

interface Alert {
  message: string;
  level: "danger" | "warning" | "info" | "hazardous" | "very_unhealthy" | "unhealthy" | "sensitive";
}

// Generate alerts based on sensor values
function generateAlerts(deviceId: string, data: Item): Alert[] {
  const alerts: Alert[] = [];

  // PM2.5 thresholds (µg/m³) - AQI Standard
  if (data.pm2_5 > 300) {
    alerts.push({ message: `Device ${deviceId}: PM2.5 level is HAZARDOUS (${data.pm2_5.toFixed(1)} µg/m³)`, level: "hazardous" });
  } else if (data.pm2_5 > 200) {
    alerts.push({ message: `Device ${deviceId}: PM2.5 level is VERY UNHEALTHY (${data.pm2_5.toFixed(1)} µg/m³)`, level: "very_unhealthy" });
  } else if (data.pm2_5 > 150) {
    alerts.push({ message: `Device ${deviceId}: PM2.5 level is UNHEALTHY (${data.pm2_5.toFixed(1)} µg/m³)`, level: "unhealthy" });
  } else if (data.pm2_5 > 100) {
    alerts.push({ message: `Device ${deviceId}: PM2.5 level is unhealthy for sensitive groups (${data.pm2_5.toFixed(1)} µg/m³)`, level: "sensitive" });
  } else if (data.pm2_5 > 50) {
    alerts.push({ message: `Device ${deviceId}: PM2.5 level is moderate (${data.pm2_5.toFixed(1)} µg/m³)`, level: "warning" });
  }

  // PM10 thresholds (µg/m³) - AQI Standard
  if (data.pm10 > 424) {
    alerts.push({ message: `Device ${deviceId}: PM10 level is HAZARDOUS (${data.pm10.toFixed(1)} µg/m³)`, level: "hazardous" });
  } else if (data.pm10 > 350) {
    alerts.push({ message: `Device ${deviceId}: PM10 level is VERY UNHEALTHY (${data.pm10.toFixed(1)} µg/m³)`, level: "very_unhealthy" });
  } else if (data.pm10 > 250) {
    alerts.push({ message: `Device ${deviceId}: PM10 level is UNHEALTHY (${data.pm10.toFixed(1)} µg/m³)`, level: "unhealthy" });
  } else if (data.pm10 > 150) {
    alerts.push({ message: `Device ${deviceId}: PM10 level is unhealthy for sensitive groups (${data.pm10.toFixed(1)} µg/m³)`, level: "sensitive" });
  } else if (data.pm10 > 50) {
    alerts.push({ message: `Device ${deviceId}: PM10 level is moderate (${data.pm10.toFixed(1)} µg/m³)`, level: "warning" });
  }

  // CO thresholds (voltage - MQ9 sensor typically outputs 0-5V)
  // Higher voltage indicates higher CO concentration
  if (data.co_val > 3.5) {
    alerts.push({ message: `Device ${deviceId}: CO sensor reading is dangerously high (${data.co_val.toFixed(2)} V)`, level: "danger" });
  } else if (data.co_val > 2.5) {
    alerts.push({ message: `Device ${deviceId}: CO sensor reading is elevated (${data.co_val.toFixed(2)} V)`, level: "warning" });
  }

  // Temperature thresholds (°C)
  if (data.temp > 35 || data.temp < 10) {
    alerts.push({ message: `Device ${deviceId}: Temperature is outside normal range (${data.temp.toFixed(1)}°C)`, level: "warning" });
  }

  // Humidity thresholds (%)
  if (data.hum > 80 || data.hum < 20) {
    alerts.push({ message: `Device ${deviceId}: Humidity is outside normal range (${data.hum.toFixed(1)}%)`, level: "warning" });
  }

  return alerts;
}

export default function HomePage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDevice, setSelectedDevice] = useState<string>("all");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/items");
        const json = await res.json();
        setItems(json.items || []);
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
  const devices = useMemo(() => {
    return Array.from(new Set(items.map(item => item.device_id))).sort();
  }, [items]);

  // Get latest data for each device
  const latestDataByDevice = useMemo(() => {
    return getLatestDataByDevice(items);
  }, [items]);

  // Get devices to display
  const devicesToShow = selectedDevice === "all" ? devices : [selectedDevice];

  // Filter data by selected device(s)
  const filteredData = useMemo(() => {
    return selectedDevice === "all" 
      ? items 
      : items.filter(item => item.device_id === selectedDevice);
  }, [items, selectedDevice]);

  if (loading) return <LoadingSpinner />;

  return (
    <ProtectedRoute>
      <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative h-96 mb-12 rounded-2xl overflow-hidden shadow-2xl">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1920&q=80')",
          }}
        >
          <div className="absolute inset-0 bg-linear-to-r from-blue-900/80 to-indigo-900/80"></div>
        </div>
        <div className="relative h-full flex items-center justify-center px-6">
          <div className="text-center text-white max-w-4xl">
            <h1 className="text-5xl md:text-6xl font-bold mb-4 drop-shadow-lg">
              Air Quality Monitoring
            </h1>
            <p className="text-xl md:text-2xl italic font-light drop-shadow-md">
              &ldquo;Breathe clean air, live a healthy life. Real-time monitoring for a safer environment.&rdquo;
            </p>
          </div>
        </div>
      </div>

      {/* Device Selector Row */}
      <div className="mb-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Select Device</h2>
              <p className="text-gray-600 text-sm">Choose a device to view its real-time data and analytics</p>
            </div>
            <div className="flex items-center gap-4">
              {devices.length > 0 && (
                <select
                  value={selectedDevice}
                  onChange={(e) => setSelectedDevice(e.target.value)}
                  className="text-sm border border-gray-300 rounded-lg px-6 py-3 bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium min-w-[200px]"
                >
                  <option value="all">All Devices</option>
                  {devices.map((device) => {
                    const latest = latestDataByDevice.get(device);
                    const isLive = latest ? isDeviceLive(latest.timestamp, 5) : false;
                    return (
                      <option key={device} value={device}>
                        {device} {isLive ? "✓" : "⚠"}
                      </option>
                    );
                  })}
                </select>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Device Sections */}
      {devicesToShow.map((deviceId) => {
        const deviceData = filteredData.filter(item => item.device_id === deviceId);
        const latest = latestDataByDevice.get(deviceId);
        const isLive = latest ? isDeviceLive(latest.timestamp, 5) : false;
        const alerts = latest ? generateAlerts(deviceId, latest) : [];

        if (deviceData.length === 0) return null;

        return (
          <div key={deviceId} className="mb-12">
            {/* Device Header */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h2 className="text-3xl font-bold text-gray-800 mb-2">Device: {deviceId}</h2>
                  <p className="text-gray-600">
                    Last updated: {latest ? new Date(Number(latest.timestamp) * 1000).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : 'N/A'}
                  </p>
                </div>
                <span className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold ${
                  isLive 
                    ? "bg-green-100 text-green-700" 
                    : "bg-red-100 text-red-700"
                }`}>
                  <span className={`w-2 h-2 rounded-full ${isLive ? "bg-green-500 animate-pulse" : "bg-red-500"}`}></span>
                  {isLive ? "Live" : "Not Live"}
                </span>
              </div>
            </div>

            {/* Current Values */}
            <div className="mb-6">
              <h3 className="text-xl font-semibold text-gray-700 mb-4">Current Values</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                <SensorCard title="Temperature" field="temp" unit="°C" data={deviceData} />
                <SensorCard title="Humidity" field="hum" unit="%" data={deviceData} />
                <SensorCard title="CO Level" field="co_val" unit="V" data={deviceData} />
                <SensorCard title="PM2.5" field="pm2_5" unit="µg/m³" data={deviceData} />
                <SensorCard title="PM10" field="pm10" unit="µg/m³" data={deviceData} />
              </div>
            </div>

             {/* Alerts */}
             {alerts.length > 0 && (
              <div className="mb-6">
                <h3 className="text-xl font-semibold text-gray-700 mb-4">Alerts</h3>
                <div className="space-y-3">
                  {alerts.map((alert, index) => (
                    <AlertCard key={index} alert={alert} />
                  ))}
                </div>
              </div>
            )}

            {/* Charts */}
            <div className="mb-6">
              <h3 className="text-xl font-semibold text-gray-700 mb-4">Analytics Charts</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <TempChart data={deviceData} />
                <HumidityChart data={deviceData} />
                <COChart data={deviceData} />
                <PM2Chart data={deviceData} />
                <PM10Chart data={deviceData} />
              </div>
            </div>
          </div>
        );
      })}
      </div>
    </ProtectedRoute>
  );
}
