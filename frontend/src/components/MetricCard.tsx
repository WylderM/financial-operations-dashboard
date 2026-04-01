import { cn } from '../lib/utils';

interface MetricCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  className?: string;
}

export function MetricCard({ title, value, subtitle, icon, trend, className }: MetricCardProps) {
  return (
    <div className={cn('card', className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 font-medium">{title}</p>
          <p className="text-2xl font-bold mt-1 text-gray-900">{value}</p>
          {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
        </div>
        <div
          className={cn(
            'p-3 rounded-xl',
            trend === 'up' && 'bg-green-50 text-green-600',
            trend === 'down' && 'bg-red-50 text-red-600',
            trend === 'neutral' && 'bg-blue-50 text-blue-600',
            !trend && 'bg-gray-50 text-gray-600',
          )}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
