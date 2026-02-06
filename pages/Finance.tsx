import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { accountApi, statsApi } from '../api';

interface Account {
  id: number;
  name: string;
  type: string;
  balance: number;
}

interface FinanceStats {
  cashBalance: number;
  wechatBalance: number;
  alipayBalance: number;
  bankBalance: number;
  totalBalance: number;
}

export const FinanceStats: React.FC = () => {
    const navigate = useNavigate();
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [financeStats, setFinanceStats] = useState<FinanceStats | null>(null);
    const [loading, setLoading] = useState(true);

    // 获取账户和财务统计数据
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [accountsData, statsData] = await Promise.all([
                    accountApi.getAllAccounts(),
                    statsApi.getFinanceStats()
                ]);
                setAccounts(accountsData);
                setFinanceStats(statsData);
            } catch (error) {
                console.error('获取财务数据失败:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);



    const getAccountByType = (type: string) => {
        return accounts.find(acc => acc.type === type);
    };

    return (
        <div className="min-h-screen pb-24 bg-dark-bg text-white">
            <header className="sticky top-0 z-40 glass border-b border-white/5 p-4 flex justify-between items-center">
                <span className="material-symbols-outlined">menu</span>
                <h2 className="font-bold">财务统计</h2>
                <div className="w-6"></div>
            </header>

            <div className="p-4 space-y-4">
                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <span className="material-symbols-outlined text-4xl text-gray-500 animate-spin">sync</span>
                    </div>
                ) : financeStats ? (
                    <>
                        {/* Balance Stats */}
                        <div className="flex justify-between items-center">
                            <h3 className="font-bold flex items-center gap-2"><span className="material-symbols-outlined text-primary">wallet</span> 账户余额统计</h3>
                            <span className="text-[10px] text-gray-500">更新于 {new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <div className="space-y-3">
                            {[
                                {n:'现金账户', v:financeStats.cashBalance.toFixed(2), p:'持平', icon:'payments', c:'text-orange-400 bg-orange-900/20'},
                                {n:'微信账户', v:financeStats.wechatBalance.toFixed(2), p:'持平', icon:'chat', c:'text-green-400 bg-green-900/20'},
                                {n:'支付宝账户', v:financeStats.alipayBalance.toFixed(2), p:'持平', icon:'qr_code_2', c:'text-blue-400 bg-blue-900/20'},
                                {n:'银行卡', v:financeStats.bankBalance.toFixed(2), p:'持平', icon:'credit_card', c:'text-purple-400 bg-purple-900/20'}
                            ].map((item, i) => (
                                <div key={i} className="bg-dark-card border border-white/5 p-4 rounded-xl flex justify-between items-center">
                                     <div className="flex gap-3 items-center">
                                         <div className={`w-10 h-10 rounded-full flex items-center justify-center ${item.c}`}>
                                             <span className="material-symbols-outlined">{item.icon}</span>
                                         </div>
                                         <div>
                                             <p className="text-[10px] text-gray-400 font-bold uppercase">{item.n}</p>
                                             <p className="text-lg font-bold">¥{item.v}</p>
                                         </div>
                                     </div>
                                     <div className="text-right">
                                         <p className="text-[10px] font-bold text-gray-400">{item.p}</p>
                                     </div>
                                </div>
                            ))}
                        </div>
                        
                        {/* Total Balance */}
                        <div className="py-4">
                            <p className="text-sm text-gray-400 font-bold uppercase mb-1">账户总余额</p>
                            <div className="flex items-baseline gap-3">
                                <h1 className="text-4xl font-bold">¥{financeStats.totalBalance.toFixed(2)}</h1>
                            </div>
                        </div>

                        {/* Monitor Cards */}
                        <h3 className="font-bold flex items-center gap-2"><span className="material-symbols-outlined text-primary">assessment</span> 收支账目监控</h3>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="bg-blue-900/10 border border-blue-500/20 p-4 rounded-xl" onClick={() => navigate('/accounts')}>
                                <p className="text-[10px] text-blue-400 font-bold uppercase">应收未收</p>
                                <div className="flex justify-between items-center mt-1">
                                    <p className="text-lg font-bold">查看详情</p>
                                    <span className="material-symbols-outlined text-blue-500 text-sm">chevron_right</span>
                                </div>
                            </div>
                            <div className="bg-orange-900/10 border border-orange-500/20 p-4 rounded-xl" onClick={() => navigate('/accounts')}>
                                <p className="text-[10px] text-orange-400 font-bold uppercase">待付货款</p>
                                <div className="flex justify-between items-center mt-1">
                                    <p className="text-lg font-bold">查看详情</p>
                                    <span className="material-symbols-outlined text-orange-500 text-sm">chevron_right</span>
                                </div>
                            </div>
                        </div>
                    </>
                ) : null}
            </div>
            
            {/* FAB */}
            <div className="fixed bottom-24 right-6 z-40">
                <button 
                    onClick={() => navigate('/manual-entry')}
                    className="w-14 h-14 rounded-full bg-primary text-white shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
                >
                    <span className="material-symbols-outlined text-2xl">add_card</span>
                </button>
            </div>
        </div>
    );
};
