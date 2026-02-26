import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { getIncomeTypes, getIncome, createIncome, deleteIncome } from '../lib/api';
import type { IncomeType, IncomeWithType } from '../lib/api';

export default function IncomePage() {
  const [types, setTypes] = useState<IncomeType[]>([]);
  const [records, setRecords] = useState<IncomeWithType[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, watch, setValue, reset } = useForm({
    defaultValues: {
      date: format(new Date(), 'yyyy-MM-dd'),
      type_id: '',
      quantity: '',
      unit_price: '',
      total_amount: 0,
      note: ''
    }
  });

  const quantity = watch('quantity');
  const unitPrice = watch('unit_price');

  useEffect(() => {
    const q = parseFloat(quantity) || 0;
    const p = parseFloat(unitPrice) || 0;
    setValue('total_amount', q * p);
  }, [quantity, unitPrice, setValue]);

  const fetchTypes = async () => {
    try {
      const data = await getIncomeTypes();
      setTypes(data);
    } catch (error: any) {
      toast.error('获取收费类型失败: ' + error.message);
    }
  };

  const fetchRecords = async () => {
    try {
      const data = await getIncome();
      setRecords(data);
    } catch (error: any) {
      toast.error('获取收入记录失败: ' + error.message);
    }
  };

  useEffect(() => {
    fetchTypes();
    fetchRecords();
  }, []);

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      await createIncome({
        date: data.date,
        type_id: parseInt(data.type_id),
        quantity: parseFloat(data.quantity),
        unit_price: parseFloat(data.unit_price),
        total_amount: parseFloat(data.total_amount),
        note: data.note || null
      });
      toast.success('收入记录已保存');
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
      await deleteIncome(id);
      toast.success('已删除');
      fetchRecords();
    } catch (error: any) {
      toast.error(error.message || '删除失败');
    }
  };

  return (
    <div className="p-4 pb-24">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold">收入记账</h1>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white p-2 rounded-full shadow-lg active:scale-95 transition-transform"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-4 rounded-2xl shadow-lg border border-blue-100 mb-6 animate-in slide-in-from-top-4 fade-in duration-200">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">日期</label>
              <input type="date" {...register('date')} className="w-full p-2 bg-gray-50 rounded-lg border border-gray-200" />
            </div>
            
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">收费类型</label>
              <select {...register('type_id', { required: true })} className="w-full p-2 bg-gray-50 rounded-lg border border-gray-200">
                <option value="">请选择</option>
                {types.map(t => <option key={t.id} value={t.id}>{t.name} ({t.unit})</option>)}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">数量</label>
                <input type="number" step="0.1" {...register('quantity', { required: true })} className="w-full p-2 bg-gray-50 rounded-lg border border-gray-200" placeholder="0.0" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">单价</label>
                <input type="number" step="0.1" {...register('unit_price', { required: true })} className="w-full p-2 bg-gray-50 rounded-lg border border-gray-200" placeholder="0.0" />
              </div>
            </div>

            <div className="bg-blue-50 p-3 rounded-xl flex justify-between items-center">
              <span className="text-sm font-medium text-blue-800">总金额</span>
              <span className="text-xl font-bold text-blue-700">¥{watch('total_amount').toFixed(2)}</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">备注</label>
              <input type="text" {...register('note')} className="w-full p-2 bg-gray-50 rounded-lg border border-gray-200" placeholder="可选备注..." />
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2 text-gray-600 bg-gray-100 rounded-xl font-medium">取消</button>
              <button type="submit" disabled={isLoading} className="flex-1 py-2 text-white bg-blue-600 rounded-xl font-medium shadow-md shadow-blue-200 disabled:opacity-50">
                {isLoading ? '保存中...' : '保存'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {records.length === 0 && (
          <div className="text-center text-gray-400 py-10 text-sm">暂无收入记录</div>
        )}
        {records.map(record => (
          <div key={record.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-gray-900">{record.type_name}</span>
                <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{record.date}</span>
              </div>
              <div className="text-sm text-gray-600">
                {record.quantity} {record.type_unit?.split('/')[1] || '单位'} × ¥{record.unit_price}
              </div>
              {record.note && <div className="text-xs text-gray-400 mt-1">{record.note}</div>}
            </div>
            <div className="text-right">
              <div className="font-bold text-green-600 text-lg">+¥{record.total_amount}</div>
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
