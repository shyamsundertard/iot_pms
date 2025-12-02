"use client";

import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { formatToISTShort, formatToISTWithDate } from "@/lib/timeUtils";
import { useState } from "react";

interface DataPoint {
  timestamp: string;
  hum: string | number;
  device_id?: string;
}

interface HumidityChartProps {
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
    const value = payload[0].value;
    return (
      <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-xl">
        <p className="text-xs font-medium text-gray-500 mb-1">{fullTime}</p>
        <p className="text-base font-bold text-teal-600">
          {`Humidity: ${value.toFixed(1)} %`}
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

export default function HumidityChart({ data }: HumidityChartProps) {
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
    h: Number(d.hum),
  }));

  // Calculate interval based on data length to prevent overcrowding
  const dataLength = filteredData.length;
  const tickInterval = dataLength > 50 ? Math.floor(dataLength / 10) : dataLength > 20 ? Math.floor(dataLength / 8) : 0;

  // Calculate Y-axis domain with padding (humidity is 0-100%)
  const maxValue = Math.max(...chartData.map(d => d.h), 0);
  const minValue = Math.min(...chartData.map(d => d.h), 100);
  const yAxisDomain = [
    Math.max(0, Math.floor(minValue * 0.95)), 
    Math.min(100, Math.ceil(maxValue * 1.05))
  ];

  return (
    <div className="bg-white p-5 rounded-xl shadow-lg border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-gray-800">Humidity</h3>
          <p className="text-xs text-gray-500">Relative Humidity (%)</p>
        </div>
        <select
          value={dataPoints}
          onChange={(e) => setDataPoints(Number(e.target.value))}
          className="text-xs border border-gray-300 rounded-lg px-3 py-1.5 bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-colors"
        >
          {DATA_POINT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <AreaChart 
          data={chartData}
          margin={{ top: 10, right: 15, left: 5, bottom: 80 }}
        >
          <defs>
            <linearGradient id="colorHumidity" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.5} />
          <XAxis 
            dataKey="time" 
            tick={{ fontSize: 11, fill: '#6b7280' }}
            angle={-45}
            textAnchor="end"
            height={80}
            interval={dataLength <= 15 ? 0 : tickInterval === 0 ? "preserveStartEnd" : tickInterval}
            tickFormatter={(value) => {
              const parts = value.split(' ');
              if (dataLength > 50 && parts.length > 1) {
                return `${parts[0]} ${parts[1]}`;
              }
              return value;
            }}
            stroke="#9ca3af"
          />
          <YAxis 
            domain={yAxisDomain}
            tick={{ fontSize: 11, fill: '#6b7280' }}
            stroke="#9ca3af"
            width={50}
            label={{ value: '%', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fill: '#6b7280', fontSize: 11 } }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area 
            type="monotone" 
            dataKey="h" 
            stroke="#14b8a6" 
            strokeWidth={2.5}
            fill="url(#colorHumidity)"
            dot={{ r: 3, fill: '#14b8a6', strokeWidth: 2, stroke: '#fff' }}
            activeDot={{ r: 5, fill: '#14b8a6', strokeWidth: 2, stroke: '#fff' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
