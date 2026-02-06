import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { statsApi } from '../api';

interface DishStatItem {
  dishName: string;
  quantity: number;
  amount: number;
  percentage: number;
}

interface SalesStats {
  totalAmount: number;
  totalQuantity: number;
  dishStats: DishStatItem[];
}

const DishStats: React.FC = () => {
    const navigate = useNavigate();
    const [filter, setFilter] = useState('本月');
    const [stats, setStats] = useState<SalesStats | null>(null);
    const [loading, setLoading] = useState(true);

    // 获取菜品销售统计
    useEffect(() => {
        const fetchStats = async () => {
            try {
                setLoading(true);
                const days = filter === '今日' ? 1 : filter === '昨日' ? 1 : filter === '近7天' ? 7 : 30;
                const statsData = await statsApi.getDishSalesStats(days);
                setStats({
                    totalAmount: statsData.reduce((sum: number, item: any) => sum + (item.amount || 0), 0),
                    totalQuantity: statsData.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0),
                    dishStats: statsData
                });
            } catch (error) {
                console.error('获取菜品统计失败:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [filter]);

    // 计算百分比
    const getPercent = (amount: number) => {
        if (!stats || stats.totalAmount === 0) return 0;
        return Math.round((amount / stats.totalAmount) * 100);
    };

    return (
        <div className="min-h-screen bg-dark-bg text-white pb-10">
             <header className="sticky top-0 z-40 glass border-b border-white/5 p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                     <button onClick={() => navigate(-1)}><span className="material-symbols-outlined">arrow_back_ios_new</span></button>
                     <h1 className="text-lg font-bold">菜品销量统计</h1>
                </div>
                <button className="text-primary font-bold text-sm" onClick={() => alert('报表已生成')}>导出报表</button>
            </header>

            <div className="p-4 space-y-6">
                {/* Time Filter */}
                <div className="bg-dark-lighter p-1 rounded-xl flex">
                    {['今日', '昨日', '近7天', '本月'].map((t) => (
                        <button 
                            key={t} 
                            onClick={() => setFilter(t)}
                            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${filter === t ? 'bg-primary text-white shadow-lg' : 'text-gray-400 hover:text-gray-200'}`}
                        >
                            {t}
                        </button>
                    ))}
                </div>

                {/* Loading State */}
                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <span className="material-symbols-outlined text-4xl text-gray-500 animate-spin">sync</span>
                    </div>
                ) : stats ? (
                    <>
                        {/* Summary Card */}
                        <div className="bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 rounded-2xl p-6 flex justify-between items-center">
                            <div>
                                <p className="text-primary font-bold text-xs uppercase mb-1">总销售额</p>
                                <h2 className="text-3xl font-black text-white">¥{stats.totalAmount.toLocaleString()}</h2>
                            </div>
                            <div className="text-right">
                                 <p className="text-gray-400 text-xs font-bold uppercase mb-1">总销量</p>
                                 <h2 className="text-xl font-bold text-white">{stats.totalQuantity.toLocaleString()} <span className="text-xs font-normal opacity-60">份</span></h2>
                            </div>
                        </div>

                        {/* Chart Header */}
                        <div className="flex justify-between items-end px-1">
                            <h3 className="font-bold text-lg">销量排行榜</h3>
                            <div className="flex items-center gap-1 text-xs text-gray-500">
                                <span>按销售额排序</span>
                                <span className="material-symbols-outlined text-sm">sort</span>
                            </div>
                        </div>

                        {/* List */}
                        <div className="space-y-3">
                            {stats.dishStats.length > 0 ? (
                                stats.dishStats.map((item, index) => (
                                    <div key={`${item.dishName}-${index}`} className="bg-dark-card p-4 rounded-xl border border-white/5 relative overflow-hidden group">
                                        {/* Progress bar background */}
                                        <div 
                                            className="absolute bottom-0 left-0 top-0 bg-white/5 transition-all duration-1000 ease-out" 
                                            style={{ width: `${getPercent(item.amount)}%` }}
                                        ></div>
                                        
                                        <div className="relative z-10 flex items-center gap-4">
                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm border ${
                                                index === 0 ? 'bg-yellow-500/20 text-yellow-500 border-yellow-500/50' :
                                                index === 1 ? 'bg-gray-400/20 text-gray-300 border-gray-400/50' :
                                                index === 2 ? 'bg-orange-500/20 text-orange-500 border-orange-500/50' :
                                                'bg-white/5 text-gray-500 border-transparent'
                                            }`}>
                                                {index + 1}
                                            </div>
                                            
                                            <div className="flex-1">
                                                <div className="flex justify-between items-start mb-1">
                                                    <h4 className="font-bold">{item.dishName}</h4>
                                                    <span className="font-bold text-lg">¥{item.amount.toLocaleString()}</span>
                                                </div>
                                                <div className="flex justify-between text-xs text-gray-400">
                                                    <span>销量 {item.quantity}</span>
                                                    <span>占比 {getPercent(item.amount)}%</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                                    <span className="material-symbols-outlined text-4xl mb-2">restaurant_menu</span>
                                    <p className="text-sm font-bold">暂无数据</p>
                                </div>
                            )}
                        </div>
                    </>
                ) : null}
            </div>
        </div>
    );
}

export default DishStats;