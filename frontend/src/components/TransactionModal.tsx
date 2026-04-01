import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X } from 'lucide-react';
import { useCreateTransaction, useCategories, useAccounts, useCostCenters } from '../hooks/useTransactions';

const schema = z.object({
  description: z.string().min(3, 'Mínimo 3 caracteres'),
  amount: z.coerce.number().positive('Valor deve ser positivo'),
  type: z.enum(['INCOME', 'EXPENSE']),
  dueDate: z.string().min(1, 'Data obrigatória'),
  accountId: z.string().uuid('Conta obrigatória'),
  categoryId: z.string().uuid('Categoria obrigatória'),
  costCenterId: z.string().optional(),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  onClose: () => void;
}

export function TransactionModal({ onClose }: Props) {
  const { mutate: create, isPending, error } = useCreateTransaction();
  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { type: 'EXPENSE' },
  });

  const selectedType = watch('type');
  const { data: categories } = useCategories(selectedType);
  const { data: accounts } = useAccounts();
  const { data: costCenters } = useCostCenters();

  const onSubmit = (data: FormData) => {
    create(data, { onSuccess: onClose });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Novo Lançamento</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm">
              Erro ao criar lançamento. Verifique os dados.
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Descrição</label>
              <input {...register('description')} className="input" placeholder="Ex: Pagamento fornecedor" />
              {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
            </div>

            <div>
              <label className="label">Tipo</label>
              <select {...register('type')} className="input">
                <option value="EXPENSE">Despesa</option>
                <option value="INCOME">Receita</option>
              </select>
            </div>

            <div>
              <label className="label">Valor (R$)</label>
              <input {...register('amount')} type="number" step="0.01" className="input" placeholder="0,00" />
              {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount.message}</p>}
            </div>

            <div>
              <label className="label">Vencimento</label>
              <input {...register('dueDate')} type="date" className="input" />
              {errors.dueDate && <p className="text-red-500 text-xs mt-1">{errors.dueDate.message}</p>}
            </div>

            <div>
              <label className="label">Conta</label>
              <select {...register('accountId')} className="input">
                <option value="">Selecione...</option>
                {accounts?.map((a: any) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
              {errors.accountId && <p className="text-red-500 text-xs mt-1">{errors.accountId.message}</p>}
            </div>

            <div>
              <label className="label">Categoria</label>
              <select {...register('categoryId')} className="input">
                <option value="">Selecione...</option>
                {categories?.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              {errors.categoryId && <p className="text-red-500 text-xs mt-1">{errors.categoryId.message}</p>}
            </div>

            <div>
              <label className="label">Centro de Custo (opcional)</label>
              <select {...register('costCenterId')} className="input">
                <option value="">Nenhum</option>
                {costCenters?.map((cc: any) => (
                  <option key={cc.id} value={cc.id}>{cc.name}</option>
                ))}
              </select>
            </div>

            <div className="col-span-2">
              <label className="label">Observações (opcional)</label>
              <textarea {...register('notes')} className="input resize-none" rows={2} />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancelar
            </button>
            <button type="submit" disabled={isPending} className="btn-primary flex-1">
              {isPending ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
