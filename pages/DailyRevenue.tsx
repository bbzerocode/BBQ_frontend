import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { accountApi } from '../api';

interface Transaction {
  id: number;
  type: string;
  amount: number;
  category: string;
  accountType?: string;
  paymentMethod?: string;
  description: string;
  createdAt?: string;
  date?: string;
  status?: string;
}

const DailyRevenue: React.FC = () => {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState('');
  const [showCalendar, setShowCalendar] = useState(false);
  const [hoveredPoint, setHoveredPoint] = useState<{ type: 'income' | 'expense'; data: any; x: number; y: number } | null>(null);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const data = await accountApi.getAllTransactions?.();
      const sortedData = (data || []).sort((a, b) => {
        const dateA = new Date(a.createdAt || a.date || 0);
        const dateB = new Date(b.createdAt || b.date || 0);
        return dateB.getTime() - dateA.getTime();
      });
      setTransactions(sortedData);
    } catch (error) {
      console.error('获取流水记录失败:', error);
      alert('获取流水记录失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string | undefined | null) => {
    if (!dateString) return '未知日期';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '无效日期';
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  const formatFullDate = (dateString: string | undefined | null) => {
    if (!dateString) return '未知日期';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '无效日期';
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTypeName = (type: string | undefined) => {
    if (type === 'INCOME') return '收入';
    if (type === 'EXPENSE') return '支出';
    return '未分类';
  };

  const getPaymentMethodName = (accountType: string | undefined, paymentMethod: string | undefined) => {
    if (accountType) {
      switch (accountType) {
        case 'CASH': return '现金';
        case 'WECHAT': return '微信';
        case 'ALIPAY': return '支付宝';
        case 'BANK': return '银行卡';
        default: return accountType;
      }
    }
    return paymentMethod || '未指定';
  };

  const getDailyStats = () => {
    const stats: { [key: string]: { income: number; expense: number; transactions: Transaction[] } } = {};
    
    transactions.forEach(transaction => {
      const dateKey = formatDate(transaction.createdAt || transaction.date);
      if (!stats[dateKey]) {
        stats[dateKey] = { income: 0, expense: 0, transactions: [] };
      }
      
      if (transaction.type === 'INCOME') {
        stats[dateKey].income += transaction.amount;
      } else if (transaction.type === 'EXPENSE') {
        stats[dateKey].expense += transaction.amount;
      }
      
      stats[dateKey].transactions.push(transaction);
    });
    
    return Object.entries(stats)
      .sort(([dateA], [dateB]) => new Date(dateB).getTime() - new Date(dateA).getTime())
      .map(([date, data]) => ({
        date,
        income: data.income,
        expense: data.expense,
        netIncome: data.income - data.expense,
        transactions: data.transactions
      }));
  };

  const dailyStats = getDailyStats();

  const filteredStats = selectedDate 
    ? dailyStats.filter(stat => {
        // 转换selectedDate为与stat.date相同的格式
        const formattedSelectedDate = new Date(selectedDate).toLocaleDateString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit'
        });
        return stat.date === formattedSelectedDate;
      })
    : dailyStats;

  const totalIncome = filteredStats.reduce((sum, stat) => sum + stat.income, 0);
  const totalExpense = filteredStats.reduce((sum, stat) => sum + stat.expense, 0);
  const totalNetIncome = filteredStats.reduce((sum, stat) => sum + stat.netIncome, 0);

  // 生成近一周的日期数据
  const getWeeklyData = () => {
    const weekData = [];
    const statsMap = new Map(dailyStats.map(stat => [stat.date, stat]));
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
      
      // 生成月-日格式的标签
      const monthDay = date.toLocaleDateString('zh-CN', {
        month: '2-digit',
        day: '2-digit'
      }).replace(/\//g, '-');
      
      const stat = statsMap.get(dateStr);
      weekData.push({
        date: dateStr,
        day: date.getDate(),
        monthDay: monthDay,
        income: stat?.income || 0,
        expense: stat?.expense || 0,
        netIncome: stat?.netIncome || 0
      });
    }
    
    return weekData;
  };

  const weeklyData = getWeeklyData();
  const maxAmount = Math.max(...weeklyData.map(d => Math.max(d.income, d.expense)), 1); // 确保至少为1，避免除以0

  return (
    <div className="min-h-screen pb-24 bg-dark-bg text-white">
      <div className="p-4 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/mine')}>
            <span className="material-symbols-outlined">arrow_back_ios_new</span>
          </button>
          <h2 className="font-bold text-lg">每日营收统计</h2>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowCalendar(true)}
            className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10"
          >
            <span className="material-symbols-outlined text-lg">calendar_today</span>
          </button>
        </div>
      </div>

      {/* 日历选择组件 */}
      {showCalendar && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-dark-card rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">选择日期</h3>
              <button 
                onClick={() => setShowCalendar(false)}
                className="text-gray-500 hover:text-white"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">选择日期</label>
                <input 
                  type="date" 
                  className="w-full bg-dark-lighter border border-white/5 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button 
                onClick={() => {
                  setSelectedDate('');
                  setShowCalendar(false);
                }}
                className="flex-1 py-2.5 bg-dark-lighter rounded-lg text-sm font-medium hover:bg-white/10 transition-colors"
              >
                显示全部
              </button>
              <button 
                onClick={() => setShowCalendar(false)}
                className="flex-1 py-2.5 bg-primary rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                确认
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="p-4 space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-dark-card rounded-xl p-4 border border-white/5">
            <div className="flex items-center gap-2 text-green-500 mb-2">
              <span className="material-symbols-outlined text-sm">arrow_downward</span>
              <span className="text-xs text-gray-400">总收入</span>
            </div>
            <p className="text-xl font-bold text-green-500">¥{totalIncome.toFixed(2)}</p>
          </div>
          <div className="bg-dark-card rounded-xl p-4 border border-white/5">
            <div className="flex items-center gap-2 text-red-500 mb-2">
              <span className="material-symbols-outlined text-sm">arrow_upward</span>
              <span className="text-xs text-gray-400">总支出</span>
            </div>
            <p className="text-xl font-bold text-red-500">¥{totalExpense.toFixed(2)}</p>
          </div>
          <div className="bg-dark-card rounded-xl p-4 border border-white/5">
            <div className="flex items-center gap-2 text-primary mb-2">
              <span className="material-symbols-outlined text-sm">account_balance</span>
              <span className="text-xs text-gray-400">净收入</span>
            </div>
            <p className="text-xl font-bold text-primary">¥{totalNetIncome.toFixed(2)}</p>
          </div>
        </div>

        <div className="bg-dark-card rounded-xl p-4 border border-white/5">
          <h3 className="font-bold mb-4">近一周走势</h3>
          <div className="h-64">
            <svg width="100%" height="100%" viewBox="0 0 400 250" className="overflow-visible">
              {/* 网格线 */}
              <g stroke="rgba(255,255,255,0.1)" strokeWidth="1">
                {[0, 25, 50, 75, 100].map((percent, i) => {
                  const y = 220 - (200 * percent / 100);
                  return (
                    <line key={i} x1="60" y1={y} x2="380" y2={y} />
                  );
                })}
              </g>
              
              {/* Y轴标签 */}
              <g fill="rgba(255,255,255,0.5)" fontSize="10" textAnchor="end" dominantBaseline="middle">
                {[100, 75, 50, 25, 0].map((percent, i) => {
                  const y = 220 - (200 * percent / 100);
                  const value = (maxAmount * percent / 100).toFixed(0);
                  return (
                    <text key={i} x="55" y={y}>{value}</text>
                  );
                })}
              </g>
              
              {/* X轴标签 */}
              <g fill="rgba(255,255,255,0.5)" fontSize="10" textAnchor="middle" dominantBaseline="hanging">
                {weeklyData.map((data, i) => {
                  const x = 60 + (320 * i / (weeklyData.length - 1));
                  return (
                    <text key={i} x={x} y="230">{data.monthDay}</text>
                  );
                })}
              </g>
              
              {/* 收入折线 */}
              <path
                d={weeklyData.map((data, i) => {
                  const x = 60 + (320 * i / (weeklyData.length - 1));
                  const y = 220 - (200 * data.income / (maxAmount || 1));
                  return i === 0 ? `M ${x} ${y}` : `L ${x} ${y}`;
                }).join(' ')}
                fill="none"
                stroke="#10b981"
                strokeWidth="2"
              />
              
              {/* 收入点 */}
              {weeklyData.map((data, i) => {
                const x = 60 + (320 * i / (weeklyData.length - 1));
                const y = 220 - (200 * data.income / (maxAmount || 1));
                return (
                  <g key={`income-${i}`}>
                    <circle
                      cx={x}
                      cy={y}
                      r="4"
                      fill="#10b981"
                      style={{ cursor: 'pointer' }}
                      onMouseEnter={() => setHoveredPoint({ type: 'income', data, x, y })}
                      onMouseLeave={() => setHoveredPoint(null)}
                    />
                  </g>
                );
              })}
              
              {/* 支出折线 */}
              <path
                d={weeklyData.map((data, i) => {
                  const x = 60 + (320 * i / (weeklyData.length - 1));
                  const y = 220 - (200 * data.expense / (maxAmount || 1));
                  return i === 0 ? `M ${x} ${y}` : `L ${x} ${y}`;
                }).join(' ')}
                fill="none"
                stroke="#ef4444"
                strokeWidth="2"
              />
              
              {/* 支出点 */}
              {weeklyData.map((data, i) => {
                const x = 60 + (320 * i / (weeklyData.length - 1));
                const y = 220 - (200 * data.expense / (maxAmount || 1));
                return (
                  <g key={`expense-${i}`}>
                    <circle
                      cx={x}
                      cy={y}
                      r="4"
                      fill="#ef4444"
                      style={{ cursor: 'pointer' }}
                      onMouseEnter={() => setHoveredPoint({ type: 'expense', data, x, y })}
                      onMouseLeave={() => setHoveredPoint(null)}
                    />
                  </g>
                );
              })}
              
              {/* 悬停提示框 */}
              {hoveredPoint && (
                <g>
                  <rect
                    x={hoveredPoint.x + 10}
                    y={hoveredPoint.y - 40}
                    width="120"
                    height="35"
                    rx="4"
                    fill="rgba(0, 0, 0, 0.8)"
                  />
                  <text
                    x={hoveredPoint.x + 18}
                    y={hoveredPoint.y - 25}
                    fill="white"
                    fontSize="12"
                  >
                    {hoveredPoint.data.monthDay}
                  </text>
                  <text
                    x={hoveredPoint.x + 18}
                    y={hoveredPoint.y - 10}
                    fill={hoveredPoint.type === 'income' ? '#10b981' : '#ef4444'}
                    fontSize="12"
                    fontWeight="bold"
                  >
                    {hoveredPoint.type === 'income' ? '收入: ' : '支出: '}
                    ¥{hoveredPoint.data[hoveredPoint.type].toFixed(2)}
                  </text>
                </g>
              )}
            </svg>
          </div>
          <div className="flex justify-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="text-sm">收入</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span className="text-sm">支出</span>
            </div>
          </div>
        </div>

        <h3 className="font-bold">每日明细</h3>
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <span className="material-symbols-outlined text-4xl text-gray-500 animate-spin">sync</span>
          </div>
        ) : filteredStats.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <span className="material-symbols-outlined text-4xl mb-2">receipt</span>
            <p className="text-sm font-bold">暂无数据</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredStats.map((stat, index) => (
              <div 
                key={index} 
                className="bg-dark-card rounded-xl p-4 border border-white/5"
              >
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-bold text-lg">{stat.date}</h4>
                  <div className="flex gap-2 text-sm">
                    <span className="text-green-500">+¥{stat.income.toFixed(2)}</span>
                    <span className="text-red-500">-¥{stat.expense.toFixed(2)}</span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-white/5 rounded-lg p-3">
                    <p className="text-xs text-gray-400 mb-1">收入</p>
                    <p className="font-bold text-green-500">¥{stat.income.toFixed(2)}</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3">
                    <p className="text-xs text-gray-400 mb-1">支出</p>
                    <p className="font-bold text-red-500">¥{stat.expense.toFixed(2)}</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3">
                    <p className="text-xs text-gray-400 mb-1">净收入</p>
                    <p className="font-bold text-primary">¥{stat.netIncome.toFixed(2)}</p>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-white/5">
                  <button 
                    onClick={() => {
                      navigate('/transactions', { state: { date: stat.date } });
                    }}
                    className="w-full py-2 text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    查看详情 ({stat.transactions.length}笔)
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DailyRevenue;