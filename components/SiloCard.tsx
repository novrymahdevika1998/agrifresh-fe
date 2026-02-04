'use client';

import { Silo } from '@/types';
import { getSiloStatus, getStatusColor, getStatusDot } from '@/lib/data';
import { Thermometer, Droplets, AlertTriangle, Activity } from 'lucide-react';

interface SiloCardProps {
  silo: Silo;
  onClick?: () => void;
  isSelected?: boolean;
}

export function SiloCard({ silo, onClick, isSelected }: SiloCardProps) {
  const reading = silo.latestReading;
  const status = reading 
    ? getSiloStatus(reading.temperature, reading.humidity) 
    : 'normal';
  
  const statusClass = getStatusColor(status);
  const dotClass = getStatusDot(status);
  
  const statusText = {
    normal: 'Healthy',
    warning: 'Attention Needed',
    critical: 'SPOILAGE RISK',
  }[status];

  return (
    <div
      onClick={onClick}
      className={`
        relative overflow-hidden rounded-xl border-2 transition-all duration-200 cursor-pointer
        ${isSelected ? 'ring-2 ring-agri-500 ring-offset-2' : ''}
        ${status === 'critical' ? 'border-danger bg-red-50/50' : 
          status === 'warning' ? 'border-warning bg-amber-50/50' : 
          'border-gray-200 bg-white hover:border-agri-300'}
      `}
    >
      {/* Status indicator bar */}
      <div className={`absolute top-0 left-0 w-1 h-full ${dotClass}`} />
      
      <div className="p-5 pl-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {silo.name || `Silo ${silo.siloNumber}`}
            </h3>
            <p className="text-sm text-gray-500">{silo.siloNumber}</p>
          </div>
          <div className={`
            flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium
            ${statusClass}
          `}>
            <span className={`w-2 h-2 rounded-full ${dotClass}`} />
            {statusText}
          </div>
        </div>

        {/* Sensor readings */}
        {reading ? (
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <div className={`
                p-2 rounded-lg
                ${status === 'critical' && reading.temperature && reading.temperature >= 30 ? 'bg-red-100' : 
                  status === 'warning' && reading.temperature && reading.temperature >= 25 ? 'bg-amber-100' : 
                  'bg-gray-100'}
              `}>
                <Thermometer className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {reading.temperature !== null && reading.temperature !== undefined 
                    ? `${reading.temperature.toFixed(1)}°` 
                    : '--'}
                </p>
                <p className="text-xs text-gray-500">Temperature</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className={`
                p-2 rounded-lg
                ${status === 'critical' && reading.humidity && reading.humidity >= 85 ? 'bg-red-100' : 
                  status === 'warning' && reading.humidity && reading.humidity >= 70 ? 'bg-amber-100' : 
                  'bg-gray-100'}
              `}>
                <Droplets className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {reading.humidity !== null && reading.humidity !== undefined 
                    ? `${reading.humidity.toFixed(0)}%` 
                    : '--'}
                </p>
                <p className="text-xs text-gray-500">Humidity</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-gray-400 py-4">
            <Activity className="w-5 h-5" />
            <span className="text-sm">No sensor data available</span>
          </div>
        )}

        {/* Alert for critical/warning */}
        {(status === 'critical' || status === 'warning') && (
          <div className={`
            mt-4 flex items-center gap-2 text-sm font-medium
            ${status === 'critical' ? 'text-danger' : 'text-warning'}
          `}>
            <AlertTriangle className="w-4 h-4" />
            <span>
              {status === 'critical' 
                ? 'Immediate action required - Spoilage risk detected!' 
                : 'Monitor closely - Conditions approaching threshold'}
            </span>
          </div>
        )}

        {/* Last updated */}
        {reading && (
          <p className="mt-3 text-xs text-gray-400">
            Last updated: {new Date(reading.timestamp).toLocaleTimeString()}
          </p>
        )}

        {/* Total readings count */}
        {silo.totalReadings && (
          <p className="mt-1 text-xs text-gray-400">
            Total readings: {silo.totalReadings}
          </p>
        )}
      </div>
    </div>
  );
}
