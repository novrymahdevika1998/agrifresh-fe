export interface Silo {
  id: number;
  siloNumber: string;
  name: string | null;
  createdAt?: string;
}

export interface SensorReading {
  id: number;
  timestamp: string;
  temperature: number | null;
  humidity: number | null;
  isError: boolean;
  rawValue?: string | null;
}

export interface SiloWithReading extends Silo {
  latestReading?: SensorReading;
  totalReadings?: string;
}

export interface SiloStatistics {
  avgTemp: number | null;
  minTemp: number | null;
  maxTemp: number | null;
  avgHumidity: number | null;
  minHumidity: number | null;
  maxHumidity: number | null;
  errorCount: string;
  totalCount: string;
}

export interface SiloDetails extends Silo {
  createdAt: string;
  statistics: SiloStatistics;
}

export interface Pagination {
  total: string;
  limit: number;
  offset: number;
  hasMore: boolean;
}

export interface ReadingsResponse {
  silo: Silo;
  readings: SensorReading[];
  pagination: Pagination;
}

export interface AnalyticsData {
  hour: string;
  avg_temperature: number;
  avg_humidity: number;
  reading_count: number;
}

// API Response wrapper
export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export type SiloStatus = 'normal' | 'warning' | 'critical';
