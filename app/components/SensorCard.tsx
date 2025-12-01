interface Item {
  timestamp: string;
  device_id?: string;
  temp: number;
  hum: number;
  co_val: number;
  pm2_5: number;
  pm10: number;
}

interface Props {
  title: string;
  field: keyof Item;
  unit: string;
  data: Item[];
}
  
export default function SensorCard({ title, field, unit, data }: Props) {
  // Sort by timestamp to get the latest reading
  const sortedData = [...data].sort((a, b) => {
    const tsA = Number(a.timestamp);
    const tsB = Number(b.timestamp);
    return tsA - tsB;
  });
  
  const latest = sortedData.length > 0 
    ? sortedData[sortedData.length - 1]?.[field] 
    : null;
  
  const displayValue = latest !== null && latest !== undefined 
    ? typeof latest === 'number' 
      ? latest.toFixed(1) 
      : latest 
    : "N/A";
  
  return (
    <div className="bg-white p-6 shadow rounded-xl">
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-3xl font-bold text-blue-600">
        {displayValue} {unit}
      </p>
      <p className="text-gray-500 text-sm mt-2">
        Latest reading from your IoT device.
      </p>
    </div>
  );
}
  