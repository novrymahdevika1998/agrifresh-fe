'use client';

import { SensorReading, AnalyticsData } from '@/types';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
} from 'recharts';

interface SiloChartProps {
  readings: SensorReading[];
  analytics?: AnalyticsData[];
}

export function SiloChart({ readings, analytics }: SiloChartProps) {
  // Use analytics data if available (hourly averages), otherwise use raw readings
  const data = analytics && analytics.length > 0
    ? analytics
        .slice()
        .sort((a, b) => new Date(a.hour).getTime() - new Date(b.hour).getTime())
        .map((a) => ({
          time: new Date(a.hour).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          temperature: a.avg_temperature,
          humidity: a.avg_humidity,
        }))
    : readings
        .slice()
        .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
        .map((r) => ({
          time: new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          temperature: r.temperature,
          humidity: r.humidity,
        }));

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">24-Hour Trend</h3>
        <div className="h-64 flex items-center justify-center text-gray-400">
          No data available
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        24-Hour Trend
        {analytics && analytics.length > 0 && (
          <span className="text-sm font-normal text-gray-500 ml-2">(Hourly averages)</span>
        )}
      </h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="time" 
              stroke="#9ca3af"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
            />
            <YAxis 
              yAxisId="temp"
              stroke="#9ca3af"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              domain={[15, 40]}
              label={{ value: '°C', angle: -90, position: 'insideLeft', style: { fill: '#9ca3af' } }}
            />
            <YAxis 
              yAxisId="hum"
              orientation="right"
              stroke="#9ca3af"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              domain={[30, 100]}
              label={{ value: '%', angle: 90, position: 'insideRight', style: { fill: '#9ca3af' } }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                fontSize: '12px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            
            {/* Threshold lines */}
            <ReferenceLine 
              yAxisId="temp" 
              y={30} 
              stroke="#ef4444" 
              strokeDasharray="5 5" 
              label={{ value: 'Critical Temp', fill: '#ef4444', fontSize: 10 }}
            />
            <ReferenceLine 
              yAxisId="hum" 
              y={85} 
              stroke="#ef4444" 
              strokeDasharray="5 5" 
              label={{ value: 'Critical Humidity', fill: '#ef4444', fontSize: 10, position: 'right' }}
            />
            
            <Line
              yAxisId="temp"
              type="monotone"
              dataKey="temperature"
              stroke="#f59e0b"
              strokeWidth={2}
              dot={false}
              name="Temperature (°C)"
              connectNulls
            />
            <Line
              yAxisId="hum"
              type="monotone"
              dataKey="humidity"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={false}
              name="Humidity (%)"
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
