import {
  format,
  formatDistanceToNow,
  isToday,
  isYesterday,
  isValid,
} from 'date-fns';

/**
 * Common date formatting functions using date-fns
 */

/**
 * Safely convert Firebase timestamp to Date object
 */
export const parseFirebaseTimestamp = (timestamp: unknown): Date | null => {
  if (!timestamp) return null;

  try {
    // Handle Firebase timestamp object
    if (
      typeof timestamp === 'object' &&
      timestamp !== null &&
      'seconds' in timestamp
    ) {
      const seconds = (timestamp as { seconds: number }).seconds;
      return new Date(seconds * 1000);
    }

    // Handle already parsed Date object
    if (timestamp instanceof Date) {
      return isValid(timestamp) ? timestamp : null;
    }

    // Handle timestamp number
    if (typeof timestamp === 'number') {
      const date = new Date(timestamp);
      return isValid(date) ? date : null;
    }

    // Handle string timestamp
    if (typeof timestamp === 'string') {
      const date = new Date(timestamp);
      return isValid(date) ? date : null;
    }

    return null;
  } catch (error) {
    console.warn('Failed to parse timestamp:', timestamp, error);
    return null;
  }
};

/**
 * Check if a date is valid
 */
export const isValidDate = (date: Date | null | undefined): date is Date => {
  return date instanceof Date && isValid(date);
};

/**
 * Format time in 24-hour format (HH:mm)
 */
export const formatTime = (date: Date): string => {
  return format(date, 'HH:mm:ss');
};

/**
 * Format time in 12-hour format (h:mm a)
 */
export const formatTime12 = (date: Date): string => {
  return format(date, 'h:mm a');
};

/**
 * Format date in a readable format (MMM dd, yyyy)
 */
export const formatDate = (date: Date): string => {
  return format(date, 'MMM dd, yyyy');
};

/**
 * Format date and time for display (MMM dd, yyyy at HH:mm)
 */
export const formatDateTime = (date: Date): string => {
  return `${formatDate(date)} at ${formatTime(date)}`;
};

/**
 * Format date and time in 12-hour format (MMM dd, yyyy at h:mm a)
 */
export const formatDateTime12 = (date: Date): string => {
  return `${formatDate(date)} at ${formatTime12(date)}`;
};

/**
 * Format date relative to now (e.g., "2 hours ago", "yesterday")
 */
export const formatRelativeTime = (date: Date): string => {
  if (isToday(date)) {
    return `Today at ${formatTime(date)}`;
  }

  if (isYesterday(date)) {
    return `Yesterday at ${formatTime(date)}`;
  }

  return formatDistanceToNow(date, { addSuffix: true });
};

/**
 * Format last connected time for device status
 */
export const formatLastConnected = (date: Date | null | undefined): string => {
  if (!isValidDate(date)) {
    return 'Unknown';
  }

  if (isToday(date)) {
    return `Today at ${formatTime(date)}`;
  }

  if (isYesterday(date)) {
    return `Yesterday at ${formatTime(date)}`;
  }

  return formatRelativeTime(date);
};

/**
 * Format current time for electronic displays
 */
export const formatCurrentTime = (): string => {
  return formatTime(new Date());
};

/**
 * Format current date for electronic displays
 */
export const formatCurrentDate = (): string => {
  return formatDate(new Date());
};

/**
 * Calculate and format device uptime based on boot time and last connected
 */
export const formatUptime = (
  bootTime: Date | null | undefined,
  lastConnected: Date | null | undefined
): string => {
  if (!isValidDate(bootTime) || !isValidDate(lastConnected)) {
    return 'Unknown';
  }

  // Calculate uptime in milliseconds
  const uptimeMs = lastConnected.getTime() - bootTime.getTime();

  // If negative or zero, return unknown
  if (uptimeMs <= 0) {
    return 'Unknown';
  }

  // Convert to seconds, minutes, hours, days
  const uptimeSeconds = Math.floor(uptimeMs / 1000);
  const days = Math.floor(uptimeSeconds / (24 * 60 * 60));
  const hours = Math.floor((uptimeSeconds % (24 * 60 * 60)) / (60 * 60));
  const minutes = Math.floor((uptimeSeconds % (60 * 60)) / 60);

  // Format based on duration
  if (days > 0) {
    if (days === 1) {
      return `1 day, ${hours}h`;
    }
    return `${days} days, ${hours}h`;
  } else if (hours > 0) {
    if (hours === 1) {
      return `1 hour, ${minutes}m`;
    }
    return `${hours}h, ${minutes}m`;
  } else if (minutes > 0) {
    if (minutes === 1) {
      return '1 minute';
    }
    return `${minutes} minutes`;
  } else {
    return 'Just started';
  }
};
