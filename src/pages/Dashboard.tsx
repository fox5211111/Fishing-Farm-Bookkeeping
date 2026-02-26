import { useEffect, useState } from 'react';
import { ArrowUpRight, ArrowDownRight, AlertCircle } from 'lucide-react';
import { getDashboardStats, getChartData } from '../lib/api';
import { isDatabaseReady } from '../lib/supabase';
import type { DashboardStats, ChartData } from '../lib/api';

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dbReady, setDbReady] = useState(true);

  useEffect(() => {
    console.log('Dashboard useEffect running');
    const ready = isDatabaseReady();
    console.log('Database ready:', ready);
    setDbReady(ready);
    
    if (!ready) {
      setError('数据库未配置。请设置 Supabase 环境变量。');
      setLoading(false);
      return;
    }
    
    const fetchData = async () => {
      try {
        console.log('Fetching data...');
        const [statsData, chartData] = await Promise.all([
          getDashboardStats(),
          getChartData(7)
        ]);
        console.log('Data fetched:', statsData, chartData);
        setStats(statsData);
        setChartData(chartData);
        setError(null);
      } catch (err: any) {
        console.error('Failed to fetch dashboard data:', err);
        setError('获取数据失败: ' + err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  console.log('Dashboard rendering, loading:', loading, 'dbReady:', dbReady, 'error:', error);

  if (loading) return <div style={{ padding: '20px', backgroundColor: 'white', minHeight: '100vh' }}>加载中...</div>;
  
  if (!dbReady) {
    return (
      <div style={{ padding: '20px', backgroundColor: '#f3f4f6', minHeight: '100vh' }}>
        <h1 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px', color: '#111827' }}>钓鱼场记账</h1>
        <div style={{ 
          backgroundColor: '#fffbeb', 
          border: '1px solid #fbbf24',
          borderRadius: '16px',
          padding: '24px',
          textAlign: 'center'
        }}>
          <div style={{ width: '48px', height: '48px', margin: '0 auto 16px', color: '#f59e0b' }}>
            <AlertCircle style={{ width: '100%', height: '100%' }} />
          </div>
          <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#92400e', marginBottom: '8px' }}>数据库未配置</h2>
          <p style={{ color: '#b45309', marginBottom: '16px' }}>请配置 Supabase 环境变量以使用完整功能</p>
          <div style={{ 
            backgroundColor: 'white', 
            borderRadius: '8px', 
            padding: '16px', 
            textAlign: 'left',
            fontFamily: 'monospace',
            fontSize: '14px',
            color: '#4b5563'
          }}>
            <p>1. 复制 .env.example 为 .env</p>
            <p>2. 填写您的 Supabase 配置：</p>
            <p style={{ color: '#2563eb', marginTop: '8px' }}>VITE_SUPABASE_URL=your_url</p>
            <p style={{ color: '#2563eb' }}>VITE_SUPABASE_ANON_KEY=your_key</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '20px', backgroundColor: '#f3f4f6', minHeight: '100vh' }}>
        <h1 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px', color: '#111827' }}>钓鱼场记账</h1>
        <div style={{ 
          backgroundColor: '#fef2f2', 
          border: '1px solid #fca5a5',
          borderRadius: '16px',
          padding: '24px',
          textAlign: 'center'
        }}>
          <div style={{ width: '48px', height: '48px', margin: '0 auto 16px', color: '#ef4444' }}>
            <AlertCircle style={{ width: '100%', height: '100%' }} />
          </div>
          <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#991b1b', marginBottom: '8px' }}>出错了</h2>
          <p style={{ color: '#b91c1c' }}>{error}</p>
        </div>
      </div>
    );
  }

  if (!stats) return <div style={{ padding: '20px', backgroundColor: 'white', minHeight: '100vh' }}>加载失败</div>;

  return (
    <div style={{ padding: '16px', backgroundColor: '#f3f4f6', minHeight: '100vh' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '20px', fontWeight: 'bold', color: '#111827' }}>钓鱼场记账</h1>
        <span style={{ fontSize: '14px', color: '#6b7280' }}>{new Date().toLocaleDateString('zh-CN')}</span>
      </header>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
        <div style={{ backgroundColor: 'white', padding: '16px', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#6b7280', marginBottom: '4px' }}>
            <ArrowUpRight style={{ width: '16px', height: '16px', color: '#10b981' }} />
            <span style={{ fontSize: '12px' }}>今日收入</span>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}>¥{stats.todayIncome.toFixed(2)}</div>
        </div>
        <div style={{ backgroundColor: 'white', padding: '16px', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#6b7280', marginBottom: '4px' }}>
            <ArrowDownRight style={{ width: '16px', height: '16px', color: '#ef4444' }} />
            <span style={{ fontSize: '12px' }}>今日支出</span>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}>¥{stats.todayExpense.toFixed(2)}</div>
        </div>
        <div style={{ 
          background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', 
          padding: '16px', 
          borderRadius: '16px', 
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          gridColumn: 'span 2',
          color: 'white'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '4px' }}>今日利润</div>
              <div style={{ fontSize: '30px', fontWeight: 'bold' }}>¥{stats.todayProfit.toFixed(2)}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '4px' }}>本月累计利润</div>
              <div style={{ fontSize: '20px', fontWeight: 600 }}>¥{stats.monthProfit.toFixed(2)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div style={{ backgroundColor: 'white', padding: '16px', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <h2 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '16px', color: '#111827' }}>近7天收支趋势</h2>
        <div style={{ height: '192px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: '100%', gap: '8px' }}>
            {chartData.map((item, index) => {
              const maxValue = Math.max(
                ...chartData.map(d => Math.max(d.income, d.expense)),
                1
              );
              const incomeHeight = (item.income / maxValue) * 100;
              const expenseHeight = (item.expense / maxValue) * 100;
              
              return (
                <div key={index} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                  <div style={{ display: 'flex', gap: '2px', alignItems: 'flex-end', height: '128px', width: '100%' }}>
                    <div 
                      style={{ 
                        flex: 1, 
                        backgroundColor: '#10b981', 
                        borderRadius: '4px 4px 0 0',
                        height: `${Math.max(incomeHeight, 4)}%`
                      }}
                    />
                    <div 
                      style={{ 
                        flex: 1, 
                        backgroundColor: '#ef4444', 
                        borderRadius: '4px 4px 0 0',
                        height: `${Math.max(expenseHeight, 4)}%`
                      }}
                    />
                  </div>
                  <span style={{ fontSize: '12px', color: '#9ca3af' }}>{item.date.slice(5)}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
