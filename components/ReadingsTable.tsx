'use client';

import { SensorReading } from '@/types';
import { getSiloStatus } from '@/lib/data';
import { AlertTriangle, CheckCircle, AlertCircle } from 'lucide-react';

interface ReadingsTableProps {
  readings: SensorReading[];
}

export function ReadingsTable({ readings }: ReadingsTableProps) {
  if (readings.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500">
        No readings available
      </div>
    );
  }

  // Show only last 10 readings
  const recentReadings = readings.slice(-10).reverse();

  const getStatusIcon = (temp: number | null, humidity: number | null) => {
    const status = getSiloStatus(temp, humidity);
    switch (status) {
      case 'critical':
        return <AlertTriangle className="w-4 h-4 text-danger" />;
      case 'warning':
        return <AlertCircle className="w-4 h-4 text-warning" />;
      default:
        return <CheckCircle className="w-4 h-4 text-agri-500" />;
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Recent Readings</h3>
        <p className="text-sm text-gray-500">Last {recentReadings.length} records</p>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">
                Time
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">
                Temperature
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">
                Humidity
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {recentReadings.map((reading) => (
              <tr 
                key={reading.id} 
                className={`hover:bg-gray-50 ${reading.isError ? 'bg-red-50/30' : ''}`}
              >
                <td className="px-4 py-3 text-sm text-gray-900">
                  {new Date(reading.timestamp).toLocaleString()}
                </td>
                <td className="px-4 py-3 text-sm">
                  <span className={`font-medium ${
                    reading.temperature && reading.temperature >= 30 ? 'text-danger' :
                    reading.temperature && reading.temperature >= 25 ? 'text-warning' :
                    'text-gray-900'
                  }`}>
                    {reading.temperature?.toFixed(1) ?? '--'}°C
                  </span>
                </td>
                <td className="px-4 py-3 text-sm">
                  <span className={`font-medium ${
                    reading.humidity && reading.humidity >= 85 ? 'text-danger' :
                    reading.humidity && reading.humidity >= 70 ? 'text-warning' :
                    'text-gray-900'
                  }`}>
                    {reading.humidity?.toFixed(0) ?? '--'}%
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(reading.temperature, reading.humidity)}
                    {reading.isError && (
                      <span className="text-xs text-danger">Error</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
