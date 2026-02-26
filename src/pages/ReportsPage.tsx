import { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, BarChart, Bar } from 'recharts';
import { format, subDays, startOfMonth, endOfMonth, startOfYear, endOfYear } from 'date-fns';
import { clsx } from 'clsx';
import { PieChart as PieIcon, BarChart as BarIcon } from 'lucide-react';
import { getIncome, getExpenses } from '../lib/api';
import type { IncomeWithType, ExpenseWithType } from '../lib/api';

interface ReportData {
  income: number;
  expense: number;
  profit: number;
  incomeByType: { name: string; value: number }[];
  expenseByType: { name: string; value: number }[];
  dailyStats: { date: string; income: number; expense: number }[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export default function ReportsPage() {
  const [range, setRange] = useState<'day' | 'week' | 'month' | 'year'>('week');
  const [chartType, setChartType] = useState<'pie' | 'bar'>('pie');
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchReport();
  }, [range]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      let startDate = '';
      let endDate = format(new Date(), 'yyyy-MM-dd');

      if (range === 'day') {
        startDate = format(new Date(), 'yyyy-MM-dd');
        endDate = startDate;
      } else if (range === 'week') {
        startDate = format(subDays(new Date(), 6), 'yyyy-MM-dd');
      } else if (range === 'month') {
        startDate = format(startOfMonth(new Date()), 'yyyy-MM-dd');
        endDate = format(endOfMonth(new Date()), 'yyyy-MM-dd');
      } else {
        startDate = format(startOfYear(new Date()), 'yyyy-MM-dd');
        endDate = format(endOfYear(new Date()), 'yyyy-MM-dd');
      }

      const [incomeList, expenseList] = await Promise.all([
        getIncome(startDate, endDate),
        getExpenses(startDate, endDate)
      ]);

      // Process Data
      const totalIncome = incomeList.reduce((sum: number, item: IncomeWithType) => sum + item.total_amount, 0);
      const totalExpense = expenseList.reduce((sum: number, item: ExpenseWithType) => sum + item.amount, 0);

      // Group by Type
      const incomeByTypeMap = new Map<string, number>();
      incomeList.forEach((item: IncomeWithType) => {
        const current = incomeByTypeMap.get(item.type_name) || 0;
        incomeByTypeMap.set(item.type_name, current + item.total_amount);
      });
      const incomeByType = Array.from(incomeByTypeMap).map(([name, value]) => ({ name, value }));

      const expenseByTypeMap = new Map<string, number>();
      expenseList.forEach((item: ExpenseWithType) => {
        const current = expenseByTypeMap.get(item.type_name) || 0;
        expenseByTypeMap.set(item.type_name, current + item.amount);
      });
      const expenseByType = Array.from(expenseByTypeMap).map(([name, value]) => ({ name, value }));

      // Daily Stats
      const dailyMap = new Map<string, { income: number; expense: number }>();
      
      [...incomeList, ...expenseList].forEach((item: any) => {
          if (!dailyMap.has(item.date)) dailyMap.set(item.date, { income: 0, expense: 0 });
      });
      
      incomeList.forEach((item: IncomeWithType) => {
          const d = dailyMap.get(item.date)!;
          d.income += item.total_amount;
      });
      expenseList.forEach((item: ExpenseWithType) => {
          const d = dailyMap.get(item.date)!;
          d.expense += item.amount;
      });

      const dailyStats = Array.from(dailyMap).map(([date, val]) => ({ date, ...val })).sort((a, b) => a.date.localeCompare(b.date));

      setData({
        income: totalIncome,
        expense: totalExpense,
        profit: totalIncome - totalExpense,
        incomeByType,
        expenseByType,
        dailyStats
      });

    } catch (e: any) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const renderChart = (data: any[], title: string) => {
    if (data.length === 0) return <div className="text-xs text-gray-400 flex items-center justify-center h-full">暂无数据</div>;

    if (chartType === 'pie') {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={70}
              paddingAngle={5}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value: number) => `¥${value.toFixed(2)}`} />
            <Legend iconSize={8} wrapperStyle={{fontSize: '10px'}} />
          </PieChart>
        </ResponsiveContainer>
      );
    } else {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" hide />
            <YAxis dataKey="name" type="category" width={80} tick={{fontSize: 10}} />
            <Tooltip formatter={(value: number) => `¥${value.toFixed(2)}`} />
            <Bar dataKey="value" fill="#8884d8" radius={[0, 4, 4, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      );
    }
  };

  return (
    <div className="p-4 pb-24 space-y-6">
      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold">统计报表</h1>
          <div className="bg-gray-100 p-1 rounded-lg flex">
            <button
              onClick={() => setChartType('pie')}
              className={clsx("p-1.5 rounded-md transition-all", chartType === 'pie' ? "bg-white shadow-sm text-blue-600" : "text-gray-400")}
            >
              <PieIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setChartType('bar')}
              className={clsx("p-1.5 rounded-md transition-all", chartType === 'bar' ? "bg-white shadow-sm text-blue-600" : "text-gray-400")}
            >
              <BarIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        <div className="bg-gray-100 p-1 rounded-lg flex text-xs font-medium overflow-x-auto">
          {(['day', 'week', 'month', 'year'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={clsx(
                "flex-1 px-3 py-1.5 rounded-md transition-all whitespace-nowrap",
                range === r ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"
              )}
            >
              {r === 'day' ? '今日' : r === 'week' ? '本周' : r === 'month' ? '本月' : '本年'}
            </button>
          ))}
        </div>
      </div>

      {loading && <div className="text-center py-10 text-gray-400">加载中...</div>}

      {!loading && data && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 text-center">
              <div className="text-xs text-gray-500 mb-1">总收入</div>
              <div className="text-sm font-bold text-green-600">¥{data.income.toFixed(0)}</div>
            </div>
            <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 text-center">
              <div className="text-xs text-gray-500 mb-1">总支出</div>
              <div className="text-sm font-bold text-red-500">¥{data.expense.toFixed(0)}</div>
            </div>
            <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 text-center">
              <div className="text-xs text-gray-500 mb-1">净利润</div>
              <div className={clsx("text-sm font-bold", data.profit >= 0 ? "text-blue-600" : "text-orange-500")}>
                ¥{data.profit.toFixed(0)}
              </div>
            </div>
          </div>

          {/* Trend Chart - Only show if range is not 'day' */}
          {range !== 'day' && (
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-sm font-bold text-gray-700 mb-4">收支趋势</h3>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.dailyStats}>
                    <defs>
                      <linearGradient id="colorInc" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                    <XAxis dataKey="date" tick={{fontSize: 10}} tickFormatter={(val) => val.slice(5)} />
                    <Tooltip />
                    <Area type="monotone" dataKey="income" stroke="#10b981" fill="url(#colorInc)" name="收入" />
                    <Area type="monotone" dataKey="expense" stroke="#ef4444" fill="url(#colorExp)" name="支出" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Composition Charts */}
          <div className="grid grid-cols-1 gap-6">
             {/* Income Composition */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-sm font-bold text-gray-700 mb-2">收入构成</h3>
              <div className="h-56 flex items-center justify-center">
                {renderChart(data.incomeByType, '收入')}
              </div>
            </div>

            {/* Expense Composition */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-sm font-bold text-gray-700 mb-2">支出构成</h3>
              <div className="h-56 flex items-center justify-center">
                 {renderChart(data.expenseByType, '支出')}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
