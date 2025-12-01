/**
 * Checks if a device's latest data is live (within threshold)
 * @param latestTimestamp - The latest timestamp from the device
 * @param thresholdSeconds - Threshold in seconds (default: 5)
 * @returns true if data is live, false otherwise
 */
export function isDeviceLive(latestTimestamp: string | number, thresholdSeconds: number = 5): boolean {
  const ts = typeof latestTimestamp === 'string' ? Number(latestTimestamp) : latestTimestamp;
  if (isNaN(ts)) return false;

  const isMilliseconds = ts > 1e12;
  const dataTime = new Date(isMilliseconds ? ts : ts * 1000);
  const now = new Date();
  const diffSeconds = (now.getTime() - dataTime.getTime()) / 1000;

  return diffSeconds <= thresholdSeconds;
}

/**
 * Gets the latest data point for each device
 */
export function getLatestDataByDevice<T extends { device_id: string; timestamp: string }>(
  data: T[]
): Map<string, T> {
  const latestByDevice = new Map<string, T>();

  data.forEach((item) => {
    const existing = latestByDevice.get(item.device_id);
    if (!existing || Number(item.timestamp) > Number(existing.timestamp)) {
      latestByDevice.set(item.device_id, item);
    }
  });

  return latestByDevice;
}

