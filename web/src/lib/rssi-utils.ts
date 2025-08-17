/**
 * RSSI (Received Signal Strength Indicator) utility functions
 * for WiFi signal strength analysis and display
 */

/**
 * Convert RSSI value to signal quality category
 */
export const getRSSICategory = (
  rssi: number | undefined
): 'excellent' | 'good' | 'fair' | 'poor' => {
  if (rssi === undefined || rssi <= -100) {
    return 'poor';
  }

  if (rssi >= -50) {
    return 'excellent'; // Very strong signal
  } else if (rssi >= -60) {
    return 'good'; // Good signal
  } else if (rssi >= -70) {
    return 'fair'; // Fair signal
  } else {
    return 'poor'; // Poor signal
  }
};

/**
 * Format RSSI value for display
 */
export const formatRSSI = (rssi: number | undefined): string => {
  if (rssi === undefined || rssi <= -100) {
    return 'No signal';
  }

  const category = getRSSICategory(rssi);
  return `${rssi} dBm (${category})`;
};

/**
 * Get signal strength as percentage (0-100)
 */
export const getRSSIPercentage = (rssi: number | undefined): number => {
  if (rssi === undefined || rssi <= -100) {
    return 0;
  }

  // Convert RSSI to percentage (rough approximation)
  // -30 dBm = 100%, -90 dBm = 0%
  const percentage = Math.max(0, Math.min(100, (rssi + 90) * (100 / 60)));
  return Math.round(percentage);
};

/**
 * Get color class for RSSI value based on signal quality
 */
export const getRSSIColor = (rssi: number | undefined): string => {
  const category = getRSSICategory(rssi);
  switch (category) {
    case 'excellent':
      return 'text-green-500';
    case 'good':
      return 'text-blue-500';
    case 'fair':
      return 'text-yellow-500';
    case 'poor':
      return 'text-red-500';
    default:
      return 'text-gray-400';
  }
};
