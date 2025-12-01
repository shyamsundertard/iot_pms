"use client";

import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from "recharts";
import { formatToISTShort, formatToISTWithDate } from "@/lib/timeUtils";
import { useState } from "react";

interface DataPoint {
  timestamp: string;
  pm10: string | number;
  device_id?: string;
}

interface PM10ChartProps {
  data: DataPoint[];
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}

interface CustomTooltipProps extends TooltipProps {
  payload?: Array<{ value: number; payload: { timeFull: string } }>;
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    const fullTime = payload[0].payload?.timeFull || label;
    return (
      <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
        <p className="text-sm font-semibold text-gray-700">{fullTime}</p>
        <p className="text-sm text-purple-600">
          {`PM10: ${payload[0].value} µg/m³`}
        </p>
      </div>
    );
  }
  return null;
};

const DATA_POINT_OPTIONS = [
  { value: 10, label: "10" },
  { value: 25, label: "25" },
  { value: 50, label: "50" },
  { value: 100, label: "100" },
  { value: -1, label: "All" },
];

export default function PM10Chart({ data }: PM10ChartProps) {
  const [dataPoints, setDataPoints] = useState(10);

  // Sort data by timestamp (ascending order)
  const sortedData = [...data].sort((a, b) => {
    const tsA = Number(a.timestamp);
    const tsB = Number(b.timestamp);
    return tsA - tsB;
  });

  // Get the latest N data points
  const filteredData = dataPoints === -1 
    ? sortedData 
    : sortedData.slice(-dataPoints);

  const chartData = filteredData.map((d) => ({
    time: formatToISTShort(d.timestamp),
    timeFull: formatToISTWithDate(d.timestamp),
    pm10: Number(d.pm10),
  }));

  // Calculate interval based on data length to prevent overcrowding
  const dataLength = filteredData.length;
  const tickInterval = dataLength > 50 ? Math.floor(dataLength / 10) : dataLength > 20 ? Math.floor(dataLength / 8) : 0;

  return (
    <div className="bg-white p-4 rounded-xl shadow">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-bold">PM10 (µg/m³)</h3>
        <select
          value={dataPoints}
          onChange={(e) => setDataPoints(Number(e.target.value))}
          className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {DATA_POINT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <ResponsiveContainer width="100%" height={280}>
        <LineChart 
          data={chartData}
          margin={{ top: 5, right: 10, left: 0, bottom: 80 }}
        >
          <XAxis 
            dataKey="time" 
            tick={{ fontSize: 10, fill: '#6b7280' }}
            angle={-45}
            textAnchor="end"
            height={80}
            interval={dataLength <= 15 ? 0 : tickInterval === 0 ? "preserveStartEnd" : tickInterval}
            tickFormatter={(value) => {
              // Always show date and time, but use shorter format if too many data points
              const parts = value.split(' ');
              if (dataLength > 50 && parts.length > 1) {
                // For very dense data, show date and time but compact
                return `${parts[0]} ${parts[1]}`; // DD/MM HH:MM:SS
              }
              return value; // Show full format (DD/MM HH:MM:SS)
            }}
          />
          <YAxis />
          <Tooltip content={<CustomTooltip />} />
          <Line 
            dataKey="pm10" 
            stroke="#8b5cf6" 
            strokeWidth={2}
            dot={{ r: 3, fill: '#8b5cf6' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

