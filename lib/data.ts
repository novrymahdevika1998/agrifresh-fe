import { Silo, SiloStatus } from '@/types';

// Thresholds for grain spoilage detection
export const TEMP_WARNING = 25; // °C
export const TEMP_CRITICAL = 30; // °C
export const HUMIDITY_WARNING = 70; // %
export const HUMIDITY_CRITICAL = 85; // %

// Get status based on temperature and humidity
export function getSiloStatus(temp: number | null, humidity: number | null): SiloStatus {
  if (temp === null || humidity === null) return 'normal';
  
  const isTempCritical = temp >= TEMP_CRITICAL;
  const isHumidityCritical = humidity >= HUMIDITY_CRITICAL;
  const isTempWarning = temp >= TEMP_WARNING;
  const isHumidityWarning = humidity >= HUMIDITY_WARNING;
  
  if (isTempCritical || isHumidityCritical || (isTempWarning && isHumidityWarning)) {
    return 'critical';
  }
  if (isTempWarning || isHumidityWarning) {
    return 'warning';
  }
  return 'normal';
}

// Get status color classes
export function getStatusColor(status: SiloStatus): string {
  switch (status) {
    case 'critical': return 'text-danger bg-red-50 border-red-200';
    case 'warning': return 'text-warning bg-amber-50 border-amber-200';
    default: return 'text-agri-600 bg-agri-50 border-agri-200';
  }
}

export function getStatusDot(status: SiloStatus): string {
  switch (status) {
    case 'critical': return 'bg-danger';
    case 'warning': return 'bg-warning';
    default: return 'bg-agri-500';
  }
}

// Statistics
export function getStats(silos: Silo[]) {
  const total = silos.length;
  const critical = silos.filter((s) => 
    s.latestReading && getSiloStatus(s.latestReading.temperature, s.latestReading.humidity) === 'critical'
  ).length;
  const warning = silos.filter((s) => 
    s.latestReading && getSiloStatus(s.latestReading.temperature, s.latestReading.humidity) === 'warning'
  ).length;
  const normal = total - critical - warning;
  
  return { total, critical, warning, normal };
}

// Re-export API functions for convenience
export {
  getSilos,
  getSiloDetails,
  getSiloReadings,
  getLatestReading,
  getSiloAnalytics,
  getSilosWithReadings,
} from './api';
