import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus, Trash2, ArrowDown, ArrowUp } from 'lucide-react';
import { format } from 'date-fns';
import { clsx } from 'clsx';
import { getFishTypes, getFishOperations, createFishOperation, deleteFishOperation } from '../lib/api';
import type { FishType, FishOperationWithType } from '../lib/api';

export default function FishPage() {
  const [types, setTypes] = useState<FishType[]>([]);
  const [records, setRecords] = useState<FishOperationWithType[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'stocking' | 'retrieving'>('stocking');
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, watch, setValue, reset } = useForm({
    defaultValues: {
      date: format(new Date(), 'yyyy-MM-dd'),
      fish_type_id: '',
      quantity: '',
      weight: '',
      unit_price: '',
      total_amount: 0,
      note: ''
    }
  });

  const weight = watch('weight');
  const unitPrice = watch('unit_price');

  useEffect(() => {
    const w = parseFloat(weight) || 0;
    const p = parseFloat(unitPrice) || 0;
    setValue('total_amount', w * p);
  }, [weight, unitPrice, setValue]);

  const fetchTypes = async () => {
    try {
      const data = await getFishTypes();
      setTypes(data);
    } catch (error: any) {
      toast.error('获取鱼种失败: ' + error.message);
    }
  };

  const fetchRecords = async () => {
    try {
      const data = await getFishOperations();
      setRecords(data);
    } catch (error: any) {
      toast.error('获取鱼情记录失败: ' + error.message);
    }
  };

  useEffect(() => {
    fetchTypes();
    fetchRecords();
  }, []);

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      await createFishOperation({
        date: data.date,
        fish_type_id: parseInt(data.fish_type_id),
        operation_type: activeTab,
        quantity: data.quantity ? parseInt(data.quantity) : null,
        weight: parseFloat(data.weight),
        unit_price: parseFloat(data.unit_price),
        total_amount: parseFloat(data.total_amount),
        note: data.note || null
      });
      toast.success(activeTab === 'stocking' ? '放鱼记录已保存' : '回鱼记录已保存');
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
      await deleteFishOperation(id);
      toast.success('已删除');
      fetchRecords();
    } catch (error: any) {
      toast.error(error.message || '删除失败');
    }
  };

  const filteredRecords = records.filter(r => r.operation_type === activeTab);

  return (
    <div className="p-4 pb-24">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold">鱼情管理</h1>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-indigo-600 text-white p-2 rounded-full shadow-lg active:scale-95 transition-transform"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      <div className="flex bg-gray-200 p-1 rounded-xl mb-6">
        <button 
          onClick={() => setActiveTab('stocking')}
          className={clsx(
            "flex-1 py-2 text-sm font-medium rounded-lg transition-all",
            activeTab === 'stocking' ? "bg-white text-indigo-600 shadow-sm" : "text-gray-500"
          )}
        >
          放鱼 (购入)
        </button>
        <button 
          onClick={() => setActiveTab('retrieving')}
          className={clsx(
            "flex-1 py-2 text-sm font-medium rounded-lg transition-all",
            activeTab === 'retrieving' ? "bg-white text-indigo-600 shadow-sm" : "text-gray-500"
          )}
        >
          回鱼 (回收)
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-4 rounded-2xl shadow-lg border border-indigo-100 mb-6 animate-in slide-in-from-top-4 fade-in duration-200">
          <div className="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-3">
            {activeTab === 'stocking' ? '新增放鱼记录' : '新增回鱼记录'}
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">日期</label>
              <input type="date" {...register('date')} className="w-full p-2 bg-gray-50 rounded-lg border border-gray-200" />
            </div>
            
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">鱼种</label>
              <select {...register('fish_type_id', { required: true })} className="w-full p-2 bg-gray-50 rounded-lg border border-gray-200">
                <option value="">请选择</option>
                {types.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">数量(尾)</label>
                <input type="number" {...register('quantity')} className="w-full p-2 bg-gray-50 rounded-lg border border-gray-200" placeholder="0" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">重量(斤)</label>
                <input type="number" step="0.1" {...register('weight', { required: true })} className="w-full p-2 bg-gray-50 rounded-lg border border-gray-200" placeholder="0.0" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">单价(元/斤)</label>
                <input type="number" step="0.1" {...register('unit_price', { required: true })} className="w-full p-2 bg-gray-50 rounded-lg border border-gray-200" placeholder="0.0" />
              </div>
            </div>

            <div className="bg-indigo-50 p-3 rounded-xl flex justify-between items-center">
              <span className="text-sm font-medium text-indigo-800">总金额</span>
              <span className="text-xl font-bold text-indigo-700">¥{watch('total_amount').toFixed(2)}</span>
            </div>
            <p className="text-[10px] text-indigo-400 mt-1">* 此金额将自动计入{activeTab === 'stocking' ? '购鱼' : '回鱼'}支出</p>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">备注</label>
              <input type="text" {...register('note')} className="w-full p-2 bg-gray-50 rounded-lg border border-gray-200" placeholder="可选备注..." />
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2 text-gray-600 bg-gray-100 rounded-xl font-medium">取消</button>
              <button type="submit" disabled={isLoading} className="flex-1 py-2 text-white bg-indigo-600 rounded-xl font-medium shadow-md shadow-indigo-200 disabled:opacity-50">
                {isLoading ? '保存中...' : '保存'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {filteredRecords.map(record => (
          <div key={record.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-gray-900">{record.fish_name}</span>
                <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{record.date}</span>
              </div>
              <div className="text-sm text-gray-600">
                {record.weight}斤 × ¥{record.unit_price} 
                {record.quantity ? ` (${record.quantity}尾)` : ''}
              </div>
              {record.note && <div className="text-xs text-gray-400 mt-1">{record.note}</div>}
            </div>
            <div className="text-right">
              <div className="font-bold text-gray-800 text-lg">¥{record.total_amount}</div>
              <div className="flex justify-end items-center gap-1 text-xs font-medium mt-1">
                {record.operation_type === 'stocking' ? (
                  <span className="text-blue-500 flex items-center"><ArrowDown className="w-3 h-3 mr-0.5" />放鱼</span>
                ) : (
                  <span className="text-orange-500 flex items-center"><ArrowUp className="w-3 h-3 mr-0.5" />回鱼</span>
                )}
              </div>
              <button onClick={() => handleDelete(record.id)} className="text-gray-300 hover:text-red-500 p-1 mt-2 ml-auto block">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {filteredRecords.length === 0 && (
          <div className="text-center text-gray-400 py-10 text-sm">暂无记录</div>
        )}
      </div>
    </div>
  );
}
