"use client";

import dynamic from "next/dynamic";

const TempChart = dynamic(() => import("./TempChart"), { ssr: false });
const HumidityChart = dynamic(() => import("./HumidityChart"), { ssr: false });
const COChart = dynamic(() => import("./COChart"), { ssr: false });
const PM2Chart = dynamic(() => import("./PM2Chart"), { ssr: false });
const PM10Chart = dynamic(() => import("./PM10Chart"), { ssr: false });

interface DataPoint {
  timestamp: string;
  device_id?: string;
  temp: string | number;
  hum: string | number;
  co_val: string | number;
  pm2_5: string | number;
  pm10: string | number;
}

interface OverviewChartsProps {
  data: DataPoint[];
}

export default function OverviewCharts({ data }: OverviewChartsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <TempChart data={data} />
      <HumidityChart data={data} />
      <COChart data={data} />
      <PM2Chart data={data} />
      <PM10Chart data={data} />
    </div>
  );
}
