'use client';

import { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/Header';
import { StatsCard } from '@/components/StatsCard';
import { SiloCard } from '@/components/SiloCard';
import { SiloChart } from '@/components/SiloChart';
import { SiloDetail } from '@/components/SiloDetail';
import { ReadingsTable } from '@/components/ReadingsTable';
import { 
  getSilosWithReadings, 
  getSiloReadings,
  getSiloAnalytics,
  getStats,
  getSiloStatus 
} from '@/lib/data';
import { Silo, SensorReading, AnalyticsData, ReadingsResponse } from '@/types';
import { AlertTriangle, Info, Wifi, WifiOff } from 'lucide-react';

export default function Dashboard() {
  const [silos, setSilos] = useState<Silo[]>([]);
  const [selectedSilo, setSelectedSilo] = useState<Silo | null>(null);
  const [chartData, setChartData] = useState<SensorReading[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData[]>([]);
  const [pagination, setPagination] = useState<ReadingsResponse['pagination'] | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isDetailTransitioning, setIsDetailTransitioning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setError(null);
      const data = await getSilosWithReadings();
      setSilos(data);
      setLastUpdated(new Date());
      
      // Update selected silo data if it exists
      setSelectedSilo((prev) => {
        if (prev) {
          const updated = data.find(s => s.id === prev.id);
          return updated ?? prev;
        }
        if (data.length > 0) {
          // Select first silo by default if none selected
          return data[0];
        }
        return prev;
      });
    } catch (err) {
      setError('Failed to connect to API server');
      console.error('Failed to fetch silos:', err);
    }
  }, []);

  const fetchChartData = useCallback(async (siloNumber: string) => {
    try {
      // Fetch both readings and analytics in parallel
      const [readingsResponse, analyticsData] = await Promise.all([
        getSiloReadings(siloNumber, 24, 0),
        getSiloAnalytics(siloNumber),
      ]);
      setChartData(readingsResponse.readings);
      setPagination(readingsResponse.pagination);
      setAnalytics(analyticsData);
    } catch (err) {
      console.error('Failed to fetch chart data:', err);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchData().then(() => setLoading(false));
  }, [fetchData]);

  // Fetch chart data when silo selected
  useEffect(() => {
    if (selectedSilo) {
      fetchChartData(selectedSilo.siloNumber);
    }
  }, [selectedSilo, fetchChartData]);

  // Smooth transition on silo change
  useEffect(() => {
    if (!selectedSilo) return;
    setIsDetailTransitioning(true);
    const timeout = setTimeout(() => {
      setIsDetailTransitioning(false);
    }, 250);
    return () => clearTimeout(timeout);
  }, [selectedSilo]);

  // Auto refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchData();
      if (selectedSilo) {
        fetchChartData(selectedSilo.siloNumber);
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchData, fetchChartData, selectedSilo]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    if (selectedSilo) {
      await fetchChartData(selectedSilo.siloNumber);
    }
    setRefreshing(false);
  };

  const handleSiloSelect = (silo: Silo) => {
    setSelectedSilo(silo);
    // Fetch chart data immediately when selecting
    fetchChartData(silo.siloNumber);
  };

  const stats = getStats(silos);
  
  // Critical silos for alerts section
  const criticalSilos = silos.filter((s) => 
    s.latestReading && getSiloStatus(s.latestReading.temperature, s.latestReading.humidity) === 'critical'
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-agri-500 mx-auto mb-4" />
            <p className="text-gray-500">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onRefresh={handleRefresh} isRefreshing={refreshing} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Connection Status */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-sm">
            {error ? (
              <span className="flex items-center gap-1.5 text-danger">
                <WifiOff className="w-4 h-4" />
                Disconnected
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-agri-600">
                <Wifi className="w-4 h-4" />
                Connected
              </span>
            )}
          </div>
          {lastUpdated && (
            <p className="text-xs text-gray-400">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-danger flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-danger">Connection Error</h3>
              <p className="text-sm text-red-700 mt-1">{error}</p>
              <p className="text-sm text-red-600 mt-1">
                Make sure the API server is running on http://localhost:3000
              </p>
              <button 
                onClick={handleRefresh}
                className="mt-2 text-sm font-medium text-red-700 underline hover:no-underline"
              >
                Retry Connection
              </button>
            </div>
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatsCard title="Total Silos" value={stats.total} type="total" />
          <StatsCard title="Healthy" value={stats.normal} type="normal" />
          <StatsCard title="Attention" value={stats.warning} type="warning" />
          <StatsCard title="Critical" value={stats.critical} type="critical" />
        </div>

        {/* Critical Alerts Banner */}
        {criticalSilos.length > 0 && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-danger flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-danger">
                Critical Alert: {criticalSilos.length} silo(s) at risk of spoilage
              </h3>
              <p className="text-sm text-red-700 mt-1">
                Immediate action required for: {criticalSilos.map(s => s.name || s.siloNumber).join(', ')}
              </p>
            </div>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Silo Cards List */}
          <div className="lg:col-span-1 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              Silo Status
              <span className="text-sm font-normal text-gray-500">
                ({silos.length} total)
              </span>
            </h2>
            
            <div className="space-y-3">
              {silos.map((silo) => (
                <SiloCard
                  key={silo.id}
                  silo={silo}
                  isSelected={selectedSilo?.id === silo.id}
                  onClick={() => handleSiloSelect(silo)}
                />
              ))}
            </div>
          </div>

          {/* Detail View */}
          <div
            className={`lg:col-span-2 space-y-6 transition-all duration-300 ease-out ${
              isDetailTransitioning ? "opacity-0 translate-y-1" : "opacity-100 translate-y-0"
            }`}
          >
            {selectedSilo ? (
              <>
                {/* Silo Statistics from API */}
                <SiloDetail silo={selectedSilo} />

                {/* Chart */}
                <SiloChart readings={chartData} analytics={analytics} />

                {/* Readings Table */}
                <ReadingsTable readings={chartData} />

                {/* Pagination Info */}
                {pagination && (
                  <div className="bg-gray-50 rounded-lg p-3 text-center text-sm text-gray-500">
                    Showing {chartData.length} of {pagination.total} readings
                  </div>
                )}

                {/* Threshold Info */}
                <div className="bg-white rounded-xl border border-gray-200 p-5">
                  <h3 className="text-sm font-semibold text-gray-900 mb-4">Alert Thresholds</h3>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Temperature</p>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Warning</span>
                          <span className="text-sm font-medium text-warning">≥ 25°C</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Critical</span>
                          <span className="text-sm font-medium text-danger">≥ 30°C</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Humidity</p>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Warning</span>
                          <span className="text-sm font-medium text-warning">≥ 70%</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Critical</span>
                          <span className="text-sm font-medium text-danger">≥ 85%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Info className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900">No silo selected</h3>
                <p className="text-sm text-gray-500 mt-1">
                  Select a silo from the list to view detailed monitoring data
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
