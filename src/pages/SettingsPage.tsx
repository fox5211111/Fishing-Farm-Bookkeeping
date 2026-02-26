import { useState, useEffect, type ChangeEvent } from 'react';
import { toast } from 'sonner';
import { Trash2, Plus, ArrowDown, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';
import {
  getIncomeTypes, getExpenseTypes, getFishTypes,
  createIncomeType, createExpenseType, createFishType,
  deleteIncomeType, deleteExpenseType, deleteFishType,
  exportAllData, restoreAllData, clearAllData
} from '../lib/api';
import type { IncomeType, ExpenseType, FishType, BackupData } from '../lib/api';

export default function SettingsPage() {
  const [incomeTypes, setIncomeTypes] = useState<IncomeType[]>([]);
  const [expenseTypes, setExpenseTypes] = useState<ExpenseType[]>([]);
  const [fishTypes, setFishTypes] = useState<FishType[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [incomeData, expenseData, fishData] = await Promise.all([
        getIncomeTypes(),
        getExpenseTypes(),
        getFishTypes()
      ]);
      setIncomeTypes(incomeData);
      setExpenseTypes(expenseData);
      setFishTypes(fishData);
    } catch (error: any) {
      toast.error('获取数据失败: ' + error.message);
    }
  };

  const handleAdd = async (category: 'income' | 'expense' | 'fish') => {
    const name = prompt('请输入名称:');
    if (!name || name.trim() === '') return;

    setIsLoading(true);
    try {
      if (category === 'income') {
        const unit = prompt('请输入单位 (如: 元/人/天):', '元/人/天');
        if (!unit || unit.trim() === '') {
          setIsLoading(false);
          return;
        }
        await createIncomeType(name.trim(), unit.trim());
      } else if (category === 'expense') {
        await createExpenseType(name.trim());
      } else {
        await createFishType(name.trim());
      }
      toast.success('添加成功');
      fetchData();
    } catch (error: any) {
      toast.error(error.message || '添加失败');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (category: 'income' | 'expense' | 'fish', id: number) => {
    if (!confirm('确定删除吗？')) return;

    setIsLoading(true);
    try {
      if (category === 'income') {
        await deleteIncomeType(id);
      } else if (category === 'expense') {
        await deleteExpenseType(id);
      } else {
        await deleteFishType(id);
      }
      toast.success('删除成功');
      fetchData();
    } catch (error: any) {
      toast.error(error.message || '删除失败');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async () => {
    setIsLoading(true);
    try {
      const data = await exportAllData();

      const wb = XLSX.utils.book_new();

      const addSheet = (data: any[], name: string) => {
        const ws = XLSX.utils.json_to_sheet(data);
        XLSX.utils.book_append_sheet(wb, ws, name);
      };

      const mapIncomeToExport = (data: any[]) => data.map(item => ({
        "编号": item.id,
        "日期": item.date,
        "收费类型ID": item.type_id,
        "数量": item.quantity,
        "单价": item.unit_price,
        "总金额": item.total_amount,
        "备注": item.note || '',
        "创建时间": item.created_at
      }));

      const mapExpenseToExport = (data: any[]) => data.map(item => ({
        "编号": item.id,
        "日期": item.date,
        "支出类型ID": item.type_id,
        "金额": item.amount,
        "备注": item.note || '',
        "创建时间": item.created_at
      }));

      const mapFishOpToExport = (data: any[]) => data.map(item => ({
        "编号": item.id,
        "日期": item.date,
        "鱼种ID": item.fish_type_id,
        "操作类型": item.operation_type === 'stocking' ? '放鱼' : '回鱼',
        "数量(尾)": item.quantity || 0,
        "重量(斤)": item.weight,
        "单价": item.unit_price,
        "总金额": item.total_amount,
        "备注": item.note || '',
        "创建时间": item.created_at
      }));

      const mapTypeToExport = (data: any[]) => data.map(item => ({
        "编号": item.id,
        "名称": item.name,
        "单位": item.unit || '',
        "已删除": item.is_deleted ? '是' : '否'
      }));

      addSheet(mapIncomeToExport(data.income), "收入记录");
      addSheet(mapExpenseToExport(data.expenses), "支出记录");
      addSheet(mapFishOpToExport(data.fishOperations), "鱼情记录");
      addSheet(mapTypeToExport(data.incomeTypes), "收费类型");
      addSheet(mapTypeToExport(data.expenseTypes), "支出类型");
      addSheet(mapTypeToExport(data.fishTypes), "鱼种");

      XLSX.writeFile(wb, `fishing_farm_data_${new Date().toISOString().split('T')[0]}.xlsx`);
      toast.success('Excel导出成功');
    } catch (e: any) {
      console.error(e);
      toast.error('导出失败: ' + e.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestore = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: 'array' });

        const toJson = (sheetName: string) => {
          const ws = wb.Sheets[sheetName];
          return ws ? XLSX.utils.sheet_to_json(ws) : [];
        };

        const mapIncomeFromImport = (data: any[]) => data.map(item => ({
          id: item["编号"],
          date: item["日期"],
          type_id: item["收费类型ID"],
          quantity: item["数量"],
          unit_price: item["单价"],
          total_amount: item["总金额"],
          note: item["备注"],
          created_at: item["创建时间"]
        }));

        const mapExpenseFromImport = (data: any[]) => data.map(item => ({
          id: item["编号"],
          date: item["日期"],
          type_id: item["支出类型ID"],
          amount: item["金额"],
          note: item["备注"],
          created_at: item["创建时间"]
        }));

        const mapFishOpFromImport = (data: any[]) => data.map(item => ({
          id: item["编号"],
          date: item["日期"],
          fish_type_id: item["鱼种ID"],
          operation_type: (item["操作类型"] === '放鱼' ? 'stocking' : 'retrieving') as 'stocking' | 'retrieving',
          quantity: item["数量(尾)"],
          weight: item["重量(斤)"],
          unit_price: item["单价"],
          total_amount: item["总金额"],
          note: item["备注"],
          created_at: item["创建时间"]
        }));

        const mapTypeFromImport = (data: any[]) => data.map(item => ({
          id: item["编号"],
          name: item["名称"],
          unit: item["单位"],
          is_deleted: item["已删除"] === '是'
        }));

        const payload: BackupData = {
          income: mapIncomeFromImport(toJson("收入记录")),
          expenses: mapExpenseFromImport(toJson("支出记录")),
          fishOperations: mapFishOpFromImport(toJson("鱼情记录")),
          incomeTypes: mapTypeFromImport(toJson("收费类型")),
          expenseTypes: mapTypeFromImport(toJson("支出类型")),
          fishTypes: mapTypeFromImport(toJson("鱼种")),
        };

        if (!confirm('警告：导入Excel将覆盖当前所有数据！确定要继续吗？')) {
          setIsLoading(false);
          return;
        }

        await restoreAllData(payload);
        toast.success('数据导入成功');
        fetchData();
      } catch (err: any) {
        console.error(err);
        toast.error('导入失败: ' + err.message);
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  const handleClearData = async () => {
    if (!confirm("警告：此操作将清空所有数据且不可恢复！\n确定要继续吗？")) return;

    setIsLoading(true);
    try {
      await clearAllData();
      toast.success('数据已清空');
      fetchData();
    } catch (error: any) {
      toast.error(error.message || '清空失败');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 pb-24 space-y-8">
      <h1 className="text-xl font-bold mb-6">设置</h1>

      {/* Income Types */}
      <section>
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-sm font-bold text-gray-700">收费类型管理</h2>
          <button
            onClick={() => handleAdd('income')}
            disabled={isLoading}
            className="text-blue-600 text-xs font-medium flex items-center gap-1 disabled:opacity-50"
          >
            <Plus className="w-3 h-3" /> 添加
          </button>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {incomeTypes.length === 0 && (
            <div className="p-4 text-center text-gray-400 text-sm">暂无收费类型</div>
          )}
          {incomeTypes.map(item => (
            <div key={item.id} className="flex justify-between items-center p-3 border-b border-gray-50 last:border-0">
              <div>
                <div className="text-sm font-medium">{item.name}</div>
                <div className="text-xs text-gray-400">{item.unit}</div>
              </div>
              <button
                onClick={() => handleDelete('income', item.id)}
                disabled={isLoading}
                className="text-gray-300 hover:text-red-500 disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Expense Types */}
      <section>
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-sm font-bold text-gray-700">支出类型管理</h2>
          <button
            onClick={() => handleAdd('expense')}
            disabled={isLoading}
            className="text-blue-600 text-xs font-medium flex items-center gap-1 disabled:opacity-50"
          >
            <Plus className="w-3 h-3" /> 添加
          </button>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {expenseTypes.length === 0 && (
            <div className="p-4 text-center text-gray-400 text-sm">暂无支出类型</div>
          )}
          {expenseTypes.map(item => (
            <div key={item.id} className="flex justify-between items-center p-3 border-b border-gray-50 last:border-0">
              <div className="text-sm font-medium">{item.name}</div>
              <button
                onClick={() => handleDelete('expense', item.id)}
                disabled={isLoading}
                className="text-gray-300 hover:text-red-500 disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Fish Types */}
      <section>
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-sm font-bold text-gray-700">鱼种管理</h2>
          <button
            onClick={() => handleAdd('fish')}
            disabled={isLoading}
            className="text-blue-600 text-xs font-medium flex items-center gap-1 disabled:opacity-50"
          >
            <Plus className="w-3 h-3" /> 添加
          </button>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {fishTypes.length === 0 && (
            <div className="p-4 text-center text-gray-400 text-sm">暂无鱼种</div>
          )}
          {fishTypes.map(item => (
            <div key={item.id} className="flex justify-between items-center p-3 border-b border-gray-50 last:border-0">
              <div className="text-sm font-medium">{item.name}</div>
              <button
                onClick={() => handleDelete('fish', item.id)}
                disabled={isLoading}
                className="text-gray-300 hover:text-red-500 disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Data Management */}
      <section className="pt-4 border-t border-gray-200">
        <h2 className="text-sm font-bold text-gray-700 mb-3">数据管理</h2>
        <div className="space-y-3">
          <button
            onClick={handleExport}
            disabled={isLoading}
            className="w-full bg-white border border-gray-200 text-gray-700 py-3 rounded-xl font-medium shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <FileSpreadsheet className="w-4 h-4 text-green-600" />
            导出数据 (Excel)
          </button>

          <div className="relative">
            <input
              type="file"
              accept=".xlsx, .xls"
              onChange={handleRestore}
              disabled={isLoading}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
            />
            <button
              disabled={isLoading}
              className="w-full bg-white border border-gray-200 text-gray-700 py-3 rounded-xl font-medium shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <ArrowDown className="w-4 h-4 text-blue-600" />
              导入数据 (Excel)
            </button>
          </div>

          <button
            onClick={handleClearData}
            disabled={isLoading}
            className="w-full bg-red-50 border border-red-100 text-red-600 py-3 rounded-xl font-medium flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
            清空所有数据
          </button>
        </div>
      </section>
    </div>
  );
}
