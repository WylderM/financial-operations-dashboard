import { useState } from 'react';
import { Plus, Search, Filter } from 'lucide-react';
import { useTransactions, useUpdateTransactionStatus } from '../hooks/useTransactions';
import { formatCurrency, formatDate, STATUS_LABELS, TYPE_LABELS } from '../lib/utils';
import { cn } from '../lib/utils';
import { TransactionModal } from '../components/TransactionModal';

const STATUS_BADGE: Record<string, string> = {
  PENDING: 'badge-pending',
  PAID: 'badge-paid',
  OVERDUE: 'badge-overdue',
  CANCELLED: 'badge-cancelled',
};

export function TransactionsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);

  const { data, isLoading } = useTransactions({
    page,
    limit: 20,
    search: search || undefined,
    type: typeFilter || undefined,
    status: statusFilter || undefined,
  });

  const { mutate: updateStatus } = useUpdateTransactionStatus();

  const transactions = data?.data || [];
  const meta = data?.meta;

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Lançamentos</h1>
          <p className="text-gray-500 text-sm mt-1">Receitas e despesas da empresa</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus size={16} />
          Novo Lançamento
        </button>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Buscar lançamentos..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="input pl-9"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
            className="input w-40"
          >
            <option value="">Todos os tipos</option>
            <option value="INCOME">Receita</option>
            <option value="EXPENSE">Despesa</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="input w-40"
          >
            <option value="">Todos os status</option>
            <option value="PENDING">Pendente</option>
            <option value="PAID">Pago</option>
            <option value="OVERDUE">Vencido</option>
            <option value="CANCELLED">Cancelado</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-gray-400">Carregando...</div>
        ) : transactions.length === 0 ? (
          <div className="p-8 text-center text-gray-400">Nenhum lançamento encontrado</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Descrição</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Tipo</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Categoria</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Vencimento</th>
                <th className="text-right px-6 py-3 text-gray-500 font-medium">Valor</th>
                <th className="text-left px-6 py-3 text-gray-500 font-medium">Status</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {transactions.map((tx: any) => (
                <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-900">{tx.description}</p>
                    <p className="text-xs text-gray-400">{tx.account?.name}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={cn(
                        'text-xs font-medium',
                        tx.type === 'INCOME' ? 'text-green-600' : 'text-red-600',
                      )}
                    >
                      {TYPE_LABELS[tx.type]}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {tx.category?.color && (
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: tx.category.color }}
                        />
                      )}
                      <span className="text-gray-600">{tx.category?.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{formatDate(tx.dueDate)}</td>
                  <td className="px-6 py-4 text-right">
                    <span
                      className={cn(
                        'font-semibold',
                        tx.type === 'INCOME' ? 'text-green-600' : 'text-red-600',
                      )}
                    >
                      {tx.type === 'INCOME' ? '+' : '-'} {formatCurrency(Number(tx.amount))}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={STATUS_BADGE[tx.status]}>{STATUS_LABELS[tx.status]}</span>
                  </td>
                  <td className="px-6 py-4">
                    {tx.status === 'PENDING' && (
                      <button
                        onClick={() => updateStatus({ id: tx.id, status: 'PAID' })}
                        className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                      >
                        Marcar pago
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        {meta && meta.totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              {meta.total} lançamentos · Página {meta.page} de {meta.totalPages}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary text-sm py-1 px-3 disabled:opacity-40"
              >
                Anterior
              </button>
              <button
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                disabled={page === meta.totalPages}
                className="btn-secondary text-sm py-1 px-3 disabled:opacity-40"
              >
                Próxima
              </button>
            </div>
          </div>
        )}
      </div>

      {showModal && <TransactionModal onClose={() => setShowModal(false)} />}
    </div>
  );
}
