import { TrendingUp, TrendingDown, Clock, AlertTriangle } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import { MetricCard } from '../components/MetricCard';
import { useDashboardOverview, useCashFlow, useDashboardAlerts } from '../hooks/useDashboard';
import { formatCurrency, formatDate, STATUS_LABELS } from '../lib/utils';

export function DashboardPage() {
  const { data: overview, isLoading: loadingOverview } = useDashboardOverview();
  const { data: cashFlow, isLoading: loadingCashFlow } = useCashFlow(6);
  const { data: alerts } = useDashboardAlerts();

  if (loadingOverview) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="text-gray-400">Carregando dashboard...</div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Financeiro</h1>
        <p className="text-gray-500 text-sm mt-1">Visão geral das operações financeiras</p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Receitas Pagas"
          value={formatCurrency(overview?.totalIncome || 0)}
          icon={<TrendingUp size={20} />}
          trend="up"
        />
        <MetricCard
          title="Despesas Pagas"
          value={formatCurrency(overview?.totalExpense || 0)}
          icon={<TrendingDown size={20} />}
          trend="down"
        />
        <MetricCard
          title="Saldo Consolidado"
          value={formatCurrency(overview?.balance || 0)}
          icon={<TrendingUp size={20} />}
          trend={overview?.balance >= 0 ? 'up' : 'down'}
        />
        <MetricCard
          title="Pendentes"
          value={formatCurrency(overview?.pending?.amount || 0)}
          subtitle={`${overview?.pending?.count || 0} lançamentos`}
          icon={<Clock size={20} />}
          trend="neutral"
        />
      </div>

      {/* Cash Flow Chart */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Fluxo de Caixa — Últimos 6 meses</h2>
        {loadingCashFlow ? (
          <div className="h-64 flex items-center justify-center text-gray-400">Carregando...</div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={cashFlow || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(value: number) => formatCurrency(value)} />
              <Legend />
              <Bar dataKey="income" name="Receitas" fill="#22c55e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expense" name="Despesas" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Alerts */}
      {alerts?.overdueTransactions?.length > 0 && (
        <div className="card border-l-4 border-red-500">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="text-red-500" size={20} />
            <h2 className="text-lg font-semibold text-gray-900">
              Lançamentos Vencidos ({alerts.overdueTransactions.length})
            </h2>
          </div>
          <div className="space-y-2">
            {alerts.overdueTransactions.slice(0, 5).map((tx: any) => (
              <div key={tx.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">{tx.description}</p>
                  <p className="text-xs text-gray-400">
                    Vencimento: {formatDate(tx.dueDate)} · {tx.account?.name}
                  </p>
                </div>
                <span className="text-red-600 font-semibold text-sm">{formatCurrency(Number(tx.amount))}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
