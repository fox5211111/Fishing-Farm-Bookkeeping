import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { getExpenseTypes, getExpenses, createExpense, deleteExpense } from '../lib/api';
import type { ExpenseType, ExpenseWithType } from '../lib/api';

export default function ExpensePage() {
  const [types, setTypes] = useState<ExpenseType[]>([]);
  const [records, setRecords] = useState<ExpenseWithType[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      date: format(new Date(), 'yyyy-MM-dd'),
      type_id: '',
      amount: '',
      note: ''
    }
  });

  const fetchTypes = async () => {
    try {
      const data = await getExpenseTypes();
      setTypes(data);
    } catch (error: any) {
      toast.error('获取支出类型失败: ' + error.message);
    }
  };

  const fetchRecords = async () => {
    try {
      const data = await getExpenses();
      setRecords(data);
    } catch (error: any) {
      toast.error('获取支出记录失败: ' + error.message);
    }
  };

  useEffect(() => {
    fetchTypes();
    fetchRecords();
  }, []);

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      await createExpense({
        date: data.date,
        type_id: parseInt(data.type_id),
        amount: parseFloat(data.amount),
        note: data.note || null
      });
      toast.success('支出记录已保存');
      setShowForm(false);
      reset();
      fetchRecords();
    } catch (error: any) {
      toast.error(error.message || '保存失败');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除这条记录吗？')) return;
    try {
      await deleteExpense(id);
      toast.success('已删除');
      fetchRecords();
    } catch (error: any) {
      toast.error(error.message || '删除失败');
    }
  };

  return (
    <div className="p-4 pb-24">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold">支出记账</h1>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-red-500 text-white p-2 rounded-full shadow-lg active:scale-95 transition-transform"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-4 rounded-2xl shadow-lg border border-red-100 mb-6 animate-in slide-in-from-top-4 fade-in duration-200">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">日期</label>
              <input type="date" {...register('date')} className="w-full p-2 bg-gray-50 rounded-lg border border-gray-200" />
            </div>
            
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">支出类型</label>
              <select {...register('type_id', { required: true })} className="w-full p-2 bg-gray-50 rounded-lg border border-gray-200">
                <option value="">请选择</option>
                {types.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">金额</label>
              <input type="number" step="0.01" {...register('amount', { required: true })} className="w-full p-2 bg-gray-50 rounded-lg border border-gray-200" placeholder="0.00" />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">备注</label>
              <input type="text" {...register('note')} className="w-full p-2 bg-gray-50 rounded-lg border border-gray-200" placeholder="可选备注..." />
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2 text-gray-600 bg-gray-100 rounded-xl font-medium">取消</button>
              <button type="submit" disabled={isLoading} className="flex-1 py-2 text-white bg-red-500 rounded-xl font-medium shadow-md shadow-red-200 disabled:opacity-50">
                {isLoading ? '保存中...' : '保存'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {records.length === 0 && (
          <div className="text-center text-gray-400 py-10 text-sm">暂无支出记录</div>
        )}
        {records.map(record => (
          <div key={record.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-gray-900">{record.type_name}</span>
                <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{record.date}</span>
              </div>
              {record.note && <div className="text-xs text-gray-400 mt-1">{record.note}</div>}
            </div>
            <div className="text-right">
              <div className="font-bold text-red-500 text-lg">-¥{record.amount}</div>
              <button onClick={() => handleDelete(record.id)} className="text-gray-300 hover:text-red-500 p-1 mt-1">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
