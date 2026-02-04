import { Silo, SensorReading, SiloDetails, AnalyticsData, ApiResponse, ReadingsResponse } from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

// Helper for API calls
async function fetchApi<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`);
  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }
  const result: ApiResponse<T> = await response.json();
  if (!result.success) {
    throw new Error('API returned unsuccessful response');
  }
  return result.data;
}

// Get all silos (already includes latestReading)
export async function getSilos(): Promise<Silo[]> {
  return fetchApi<Silo[]>('/silos');
}

// Get silo details with statistics
export async function getSiloDetails(siloNumber: string): Promise<SiloDetails> {
  return fetchApi<SiloDetails>(`/silos/${siloNumber}`);
}

// Get readings for a specific silo
export async function getSiloReadings(
  siloNumber: string, 
  limit = 24, 
  offset = 0
): Promise<ReadingsResponse> {
  return fetchApi<ReadingsResponse>(`/silos/${siloNumber}/readings?limit=${limit}&offset=${offset}`);
}

// Get latest reading for a silo
export async function getLatestReading(siloNumber: string): Promise<SensorReading> {
  return fetchApi<SensorReading>(`/silos/${siloNumber}/latest`);
}

// Get hourly analytics for last 24 hours
export async function getSiloAnalytics(
  siloNumber: string, 
  startDate?: string, 
  endDate?: string
): Promise<AnalyticsData[]> {
  let endpoint = `/silos/${siloNumber}/analytics`;
  if (startDate && endDate) {
    endpoint += `?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`;
  }
  return fetchApi<AnalyticsData[]>(endpoint);
}

// Get all silos with their latest readings (simplified since API already includes latestReading)
export async function getSilosWithReadings(): Promise<Silo[]> {
  return getSilos();
}
