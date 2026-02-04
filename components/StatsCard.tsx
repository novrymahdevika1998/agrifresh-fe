import { CheckCircle, AlertTriangle, XCircle, Warehouse } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: number;
  type: 'total' | 'normal' | 'warning' | 'critical';
}

const icons = {
  total: Warehouse,
  normal: CheckCircle,
  warning: AlertTriangle,
  critical: XCircle,
};

const styles = {
  total: 'bg-gray-50 border-gray-200 text-gray-900',
  normal: 'bg-agri-50 border-agri-200 text-agri-700',
  warning: 'bg-amber-50 border-amber-200 text-amber-700',
  critical: 'bg-red-50 border-red-200 text-danger',
};

const iconStyles = {
  total: 'text-gray-500',
  normal: 'text-agri-500',
  warning: 'text-warning',
  critical: 'text-danger',
};

export function StatsCard({ title, value, type }: StatsCardProps) {
  const Icon = icons[type];
  
  return (
    <div className={`rounded-xl border p-4 ${styles[type]}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium opacity-80">{title}</p>
          <p className="text-3xl font-bold mt-1">{value}</p>
        </div>
        <Icon className={`w-8 h-8 ${iconStyles[type]}`} />
      </div>
    </div>
  );
}
