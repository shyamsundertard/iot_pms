export function formatToIST(timestamp: string | number): string {
  const ts = typeof timestamp === 'string' ? Number(timestamp) : timestamp;
  if (isNaN(ts)) throw new Error("Invalid timestamp");

  const isMilliseconds = ts > 1e12;
  const date = new Date(isMilliseconds ? ts : ts * 1000);

  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
}

/**
 * Formats timestamp to show date, day, and time with seconds (IST)
 * Format: "DD/MM/YYYY, Day, HH:MM:SS"
 */
export function formatToISTWithDate(timestamp: string | number): string {
  const ts = typeof timestamp === 'string' ? Number(timestamp) : timestamp;
  if (isNaN(ts)) throw new Error("Invalid timestamp");

  const isMilliseconds = ts > 1e12;
  const date = new Date(isMilliseconds ? ts : ts * 1000);

  const dateFormatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  const dayFormatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
  });

  const timeFormatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const dateStr = dateFormatter.format(date);
  const dayStr = dayFormatter.format(date);
  const timeStr = timeFormatter.format(date);

  return `${dateStr}, ${dayStr}, ${timeStr}`;
}

/**
 * Formats timestamp for chart X-axis (compact format with date, day, and time)
 * Format: "DD/MM HH:MM:SS" or "Day HH:MM:SS" depending on data density
 */
export function formatToISTShort(timestamp: string | number): string {
  const ts = typeof timestamp === 'string' ? Number(timestamp) : timestamp;
  if (isNaN(ts)) throw new Error("Invalid timestamp");

  const isMilliseconds = ts > 1e12;
  const date = new Date(isMilliseconds ? ts : ts * 1000);

  const dateFormatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: '2-digit',
  });

  const timeFormatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const dateStr = dateFormatter.format(date);
  const timeStr = timeFormatter.format(date);

  return `${dateStr} ${timeStr}`;
}