'use client';

import { Silo, SiloDetails } from '@/types';
import { getSiloDetails, getSiloStatus } from '@/lib/data';
import { useState, useEffect } from 'react';
import { Thermometer, Droplets, TrendingUp, TrendingDown, Activity, Calendar, AlertCircle } from 'lucide-react';

interface SiloDetailProps {
  silo: Silo;
}

export function SiloDetail({ silo }: SiloDetailProps) {
  const [details, setDetails] = useState<SiloDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getSiloDetails(silo.siloNumber);
        setDetails(data);
      } catch (err) {
        setError('Failed to load statistics');
        console.error('Failed to fetch silo details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [silo.siloNumber]);

  const reading = silo.latestReading;
  const status = reading 
    ? getSiloStatus(reading.temperature, reading.humidity)
    : 'normal';

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="h-20 bg-gray-200 rounded"></div>
            <div className="h-20 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center gap-2 text-danger">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  const stats = details?.statistics;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            {silo.name || `Silo ${silo.siloNumber}`}
          </h2>
          <p className="text-sm text-gray-500">Detailed Statistics</p>
        </div>
        <div className={`px-3 py-1 rounded-full text-sm font-medium ${
          status === 'critical' ? 'bg-red-100 text-danger' :
          status === 'warning' ? 'bg-amber-100 text-warning' :
          'bg-agri-100 text-agri-700'
        }`}>
          {status === 'critical' ? 'SPOILAGE RISK' :
           status === 'warning' ? 'Attention Needed' : 'Healthy'}
        </div>
      </div>

      {/* Current Reading */}
      {reading && (
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Thermometer className="w-5 h-5 text-gray-500" />
              <span className="text-sm text-gray-500">Current Temperature</span>
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {reading.temperature?.toFixed(1) ?? '--'}°C
            </p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Droplets className="w-5 h-5 text-gray-500" />
              <span className="text-sm text-gray-500">Current Humidity</span>
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {reading.humidity?.toFixed(0) ?? '--'}%
            </p>
          </div>
        </div>
      )}

      {/* Statistics */}
      {stats && (
        <div className="space-y-4">
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
            24-Hour Statistics
          </h3>
          
          <div className="grid grid-cols-2 gap-4">
            {/* Temperature Stats */}
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Max Temp</span>
                </div>
                <span className="font-semibold text-gray-900">
                  {stats.maxTemp?.toFixed(1) ?? '--'}°C
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Min Temp</span>
                </div>
                <span className="font-semibold text-gray-900">
                  {stats.minTemp?.toFixed(1) ?? '--'}°C
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Avg Temp</span>
                </div>
                <span className="font-semibold text-gray-900">
                  {stats.avgTemp?.toFixed(1) ?? '--'}°C
                </span>
              </div>
            </div>

            {/* Humidity Stats */}
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Max Humidity</span>
                </div>
                <span className="font-semibold text-gray-900">
                  {stats.maxHumidity?.toFixed(0) ?? '--'}%
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Min Humidity</span>
                </div>
                <span className="font-semibold text-gray-900">
                  {stats.minHumidity?.toFixed(0) ?? '--'}%
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Avg Humidity</span>
                </div>
                <span className="font-semibold text-gray-900">
                  {stats.avgHumidity?.toFixed(0) ?? '--'}%
                </span>
              </div>
            </div>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-3 bg-agri-50 rounded-lg">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-agri-600" />
                <span className="text-sm text-agri-700">Total Readings</span>
              </div>
              <span className="font-bold text-agri-700">{stats.totalCount}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-danger" />
                <span className="text-sm text-red-700">Error Count</span>
              </div>
              <span className="font-bold text-danger">{stats.errorCount}</span>
            </div>
          </div>
        </div>
      )}

      {/* Last Updated */}
      {reading && (
        <p className="mt-4 text-xs text-gray-400 text-right">
          Last reading: {new Date(reading.timestamp).toLocaleString()}
        </p>
      )}
    </div>
  );
}
