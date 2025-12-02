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

// Define ranges and colors for each sensor type
const getSensorConfig = (field: string) => {
  switch (field) {
    case 'temp':
      // Temperature: 0-40°C
      const tempRanges = [
        { min: 0, max: 10, color: '#3b82f6', label: 'Cold' },
        { min: 10, max: 15, color: '#60a5fa', label: 'Cool' },
        { min: 15, max: 30, color: '#10b981', label: 'Normal' },
        { min: 30, max: 35, color: '#f59e0b', label: 'Warm' },
        { min: 35, max: 40, color: '#ef4444', label: 'Hot' },
      ];
      return { min: 0, max: 40, ranges: tempRanges };

    case 'hum':
      // Humidity: 0-100%
      const humRanges = [
        { min: 0, max: 20, color: '#ef4444', label: 'Very Dry' },
        { min: 20, max: 30, color: '#f59e0b', label: 'Dry' },
        { min: 30, max: 70, color: '#10b981', label: 'Normal' },
        { min: 70, max: 80, color: '#f59e0b', label: 'Humid' },
        { min: 80, max: 100, color: '#ef4444', label: 'Very Humid' },
      ];
      return { min: 0, max: 100, ranges: humRanges };

    case 'co_val':
      // CO Voltage: 0-3.3V
      const coRanges = [
        { min: 0, max: 1.5, color: '#10b981', label: 'Low' },
        { min: 1.5, max: 2.5, color: '#f59e0b', label: 'Moderate' },
        { min: 2.5, max: 3.3, color: '#ef4444', label: 'High' },
      ];
      return { min: 0, max: 3.3, ranges: coRanges };

    case 'pm2_5':
      // PM2.5: AQI Standard Ranges (µg/m³)
      // 0-50: Good, 51-100: Moderate, 101-150: Unhealthy for Sensitive, 151-200: Unhealthy, 201-300: Very Unhealthy, 301+: Hazardous
      const pm25Ranges = [
        { min: 0, max: 50, color: '#10b981', label: 'Good' },
        { min: 50.1, max: 100, color: '#f59e0b', label: 'Moderate' },
        { min: 100.1, max: 150, color: '#fbbf24', label: 'Unhealthy for Sensitive' },
        { min: 150.1, max: 200, color: '#ef4444', label: 'Unhealthy' },
        { min: 200.1, max: 300, color: '#dc2626', label: 'Very Unhealthy' },
        { min: 300.1, max: 500, color: '#991b1b', label: 'Hazardous' },
      ];
      return { min: 0, max: 500, ranges: pm25Ranges };

    case 'pm10':
      // PM10: AQI Standard Ranges (µg/m³)
      // 0-50: Good, 51-150: Moderate, 151-250: Unhealthy for Sensitive, 251-350: Unhealthy, 351-424: Very Unhealthy, 425+: Hazardous
      const pm10Ranges = [
        { min: 0, max: 50, color: '#10b981', label: 'Good' },
        { min: 50.1, max: 150, color: '#f59e0b', label: 'Moderate' },
        { min: 150.1, max: 250, color: '#fbbf24', label: 'Unhealthy for Sensitive' },
        { min: 250.1, max: 350, color: '#ef4444', label: 'Unhealthy' },
        { min: 350.1, max: 424, color: '#dc2626', label: 'Very Unhealthy' },
        { min: 424.1, max: 600, color: '#991b1b', label: 'Hazardous' },
      ];
      return { min: 0, max: 600, ranges: pm10Ranges };

    default:
      return { min: 0, max: 100, ranges: [{ min: 0, max: 100, color: '#6b7280', label: 'Unknown' }] };
  }
};

// Professional Gauge Meter Component with Needle
const GaugeMeter = ({ 
  value, 
  min, 
  max, 
  ranges, 
  size = 220 
}: { 
  value: number; 
  min: number; 
  max: number; 
  ranges: Array<{ min: number; max: number; color: string; label: string }>; 
  size?: number;
}) => {
  const centerX = size / 2;
  const centerY = size / 2;
  const outerRadius = size * 0.42;
  const innerRadius = size * 0.32;
  const startAngle = -140; // Start at bottom left
  const endAngle = 140; // End at bottom right
  const totalAngle = endAngle - startAngle;

  // Calculate needle angle
  const normalizedValue = Math.max(min, Math.min(max, value));
  const percentage = ((normalizedValue - min) / (max - min)) * 100;
  const needleAngle = startAngle + (percentage / 100) * totalAngle;

  // Find current range for needle color (handle edge cases for max values)
  const currentRange = ranges.find(r => {
    if (r.max === max && value >= r.min) return true; // Include max value in last range
    return value >= r.min && value < r.max;
  }) || ranges[ranges.length - 1];

  // Calculate arc path for a range (as a ring segment)
  const getArcPath = (rangeMin: number, rangeMax: number, color: string) => {
    const rangeStartPercent = ((rangeMin - min) / (max - min)) * 100;
    const rangeEndPercent = ((rangeMax - min) / (max - min)) * 100;
    const rangeStartAngle = startAngle + (rangeStartPercent / 100) * totalAngle;
    const rangeEndAngle = startAngle + (rangeEndPercent / 100) * totalAngle;
    
    const startRad = (rangeStartAngle * Math.PI) / 180;
    const endRad = (rangeEndAngle * Math.PI) / 180;
    
    const outerStartX = centerX + outerRadius * Math.cos(startRad);
    const outerStartY = centerY + outerRadius * Math.sin(startRad);
    const outerEndX = centerX + outerRadius * Math.cos(endRad);
    const outerEndY = centerY + outerRadius * Math.sin(endRad);
    
    const innerStartX = centerX + innerRadius * Math.cos(startRad);
    const innerStartY = centerY + innerRadius * Math.sin(startRad);
    const innerEndX = centerX + innerRadius * Math.cos(endRad);
    const innerEndY = centerY + innerRadius * Math.sin(endRad);
    
    const largeArcFlag = rangeEndAngle - rangeStartAngle > 180 ? 1 : 0;
    
    return {
      path: `M ${outerStartX} ${outerStartY} 
             A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${outerEndX} ${outerEndY}
             L ${innerEndX} ${innerEndY}
             A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${innerStartX} ${innerStartY}
             Z`,
      color
    };
  };

  // Needle design - pointer shape
  // Calculate needle at 0 degrees (pointing up), then rotate it
  const needleLength = outerRadius * 0.9;
  const needleBackLength = 15;
  
  // Needle pointing straight up (0 degrees = -90 degrees in SVG coordinates)
  const baseAngle = -90 * (Math.PI / 180); // Pointing straight up
  const needleTipX = centerX + needleLength * Math.cos(baseAngle);
  const needleTipY = centerY + needleLength * Math.sin(baseAngle);
  
  // Create a pointer shape for the needle (perpendicular to the needle)
  const backAngle1 = baseAngle + Math.PI / 2;
  const backAngle2 = baseAngle - Math.PI / 2;
  const backX1 = centerX + needleBackLength * Math.cos(backAngle1);
  const backY1 = centerY + needleBackLength * Math.sin(backAngle1);
  const backX2 = centerX + needleBackLength * Math.cos(backAngle2);
  const backY2 = centerY + needleBackLength * Math.sin(backAngle2);

  // Generate tick marks (major and minor)
  const majorTicks = [0, 25, 50, 75, 100];
  const minorTicks: number[] = [];
  for (let i = 0; i <= 100; i += 5) {
    if (!majorTicks.includes(i)) {
      minorTicks.push(i);
    }
  }

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="overflow-visible" style={{ filter: 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1))' }}>
        <defs>
          {/* Gradient definitions for better visual appeal */}
          {ranges.map((range, index) => (
            <linearGradient key={`grad-${index}`} id={`gradient-${index}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={range.color} stopOpacity="0.8" />
              <stop offset="100%" stopColor={range.color} stopOpacity="0.4" />
            </linearGradient>
          ))}
        </defs>

        {/* Outer ring background */}
        <path
          d={`M ${centerX + outerRadius * Math.cos((startAngle * Math.PI) / 180)} ${centerY + outerRadius * Math.sin((startAngle * Math.PI) / 180)} 
              A ${outerRadius} ${outerRadius} 0 1 1 ${centerX + outerRadius * Math.cos((endAngle * Math.PI) / 180)} ${centerY + outerRadius * Math.sin((endAngle * Math.PI) / 180)}`}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="16"
          strokeLinecap="round"
        />

        {/* Draw colored range arcs */}
        {ranges.map((range, index) => {
          const arc = getArcPath(range.min, range.max, range.color);
          return (
            <path
              key={index}
              d={arc.path}
              fill={`url(#gradient-${index})`}
              stroke={range.color}
              strokeWidth="1.5"
              opacity="0.9"
            />
          );
        })}

        {/* Minor tick marks */}
        {minorTicks.map((tickPercent) => {
          const tickAngle = startAngle + (tickPercent / 100) * totalAngle;
          const tickRad = (tickAngle * Math.PI) / 180;
          const tickStartX = centerX + (outerRadius - 8) * Math.cos(tickRad);
          const tickStartY = centerY + (outerRadius - 8) * Math.sin(tickRad);
          const tickEndX = centerX + (outerRadius - 4) * Math.cos(tickRad);
          const tickEndY = centerY + (outerRadius - 4) * Math.sin(tickRad);
          
          return (
            <line
              key={`minor-${tickPercent}`}
              x1={tickStartX}
              y1={tickStartY}
              x2={tickEndX}
              y2={tickEndY}
              stroke="#9ca3af"
              strokeWidth="1.5"
              opacity="0.6"
            />
          );
        })}

        {/* Major tick marks with labels */}
        {majorTicks.map((tickPercent) => {
          const tickAngle = startAngle + (tickPercent / 100) * totalAngle;
          const tickRad = (tickAngle * Math.PI) / 180;
          const tickStartX = centerX + (outerRadius - 12) * Math.cos(tickRad);
          const tickStartY = centerY + (outerRadius - 12) * Math.sin(tickRad);
          const tickEndX = centerX + outerRadius * Math.cos(tickRad);
          const tickEndY = centerY + outerRadius * Math.sin(tickRad);
          
          const tickValue = min + (tickPercent / 100) * (max - min);
          
          return (
            <g key={`major-${tickPercent}`}>
              <line
                x1={tickStartX}
                y1={tickStartY}
                x2={tickEndX}
                y2={tickEndY}
                stroke="#4b5563"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <text
                x={centerX + (outerRadius + 20) * Math.cos(tickRad)}
                y={centerY + (outerRadius + 20) * Math.sin(tickRad)}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="11"
                fill="#374151"
                fontWeight="600"
                className="font-sans"
              >
                {tickValue.toFixed(tickValue < 1 ? 1 : 0)}
              </text>
            </g>
          );
        })}

        {/* Needle - pointer shape */}
        {/* Base needle is at -90 degrees (pointing up), rotate to target angle */}
        <g style={{ transform: `rotate(${needleAngle + 90}deg)`, transformOrigin: `${centerX}px ${centerY}px` }}>
          <polygon
            points={`${centerX},${centerY} ${needleTipX},${needleTipY} ${backX1},${backY1}`}
            fill={currentRange.color}
            stroke="#fff"
            strokeWidth="1"
            opacity="0.95"
            style={{ transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)' }}
          />
          <polygon
            points={`${centerX},${centerY} ${needleTipX},${needleTipY} ${backX2},${backY2}`}
            fill={currentRange.color}
            stroke="#fff"
            strokeWidth="1"
            opacity="0.95"
            style={{ transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)' }}
          />
        </g>

        {/* Needle center - professional design */}
        <circle
          cx={centerX}
          cy={centerY}
          r="12"
          fill="#1f2937"
          stroke="#fff"
          strokeWidth="3"
          style={{ filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2))' }}
        />
        <circle
          cx={centerX}
          cy={centerY}
          r="6"
          fill={currentRange.color}
          opacity="0.8"
        />
      </svg>
    </div>
  );
};
  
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
      ? latest.toFixed(field === 'co_val' ? 2 : 1) 
      : latest 
    : null;

  if (displayValue === null) {
    return (
      <div className="bg-white p-6 shadow-lg rounded-xl border border-gray-100">
        <h3 className="text-lg font-bold text-gray-700 mb-4 text-center">{title}</h3>
        <div className="flex items-center justify-center h-48">
          <p className="text-gray-400">No data</p>
        </div>
      </div>
    );
  }

  const numericValue = typeof latest === 'number' ? latest : parseFloat(String(latest));
  const config = getSensorConfig(field);
  // Find current range (handle edge cases for max values)
  const currentRange = config.ranges.find(r => {
    if (r.max === config.max && numericValue >= r.min) return true; // Include max value in last range
    return numericValue >= r.min && numericValue < r.max;
  }) || config.ranges[config.ranges.length - 1];

  return (
    <div className="bg-gradient-to-br from-white to-gray-50 p-6 shadow-lg rounded-xl border border-gray-200 hover:shadow-xl transition-all duration-300">
      <h3 className="text-lg font-bold text-gray-800 mb-5 text-center tracking-tight">{title}</h3>
      
      <div className="flex flex-col items-center">
        {/* Professional Gauge Meter with Needle */}
        <div className="relative mb-5">
          <GaugeMeter 
            value={numericValue}
            min={config.min}
            max={config.max}
            ranges={config.ranges}
            size={220}
          />
          {/* Value display in center with better styling */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <p className="text-4xl font-bold mb-1" style={{ color: currentRange.color, textShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
              {displayValue}
            </p>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{unit}</p>
          </div>
        </div>

        {/* Status indicator with better design */}
        <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-full border border-gray-200">
          <div 
            className="w-3 h-3 rounded-full shadow-sm" 
            style={{ backgroundColor: currentRange.color }}
          ></div>
          <span className="text-sm font-semibold text-gray-700">
            {currentRange.label}
          </span>
        </div>

        {/* Range info with better styling */}
        <p className="text-xs text-gray-400 mt-3 text-center font-medium">
          Range: {config.min} - {config.max} {unit}
        </p>
      </div>
    </div>
  );
}
