import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { accountApi } from '../api';

interface Transaction {
    id: number;
    customerName: string;
    amount: number;
    remainingAmount?: number;
    status: string;
    category?: string;
    description?: string;
    createdAt: string;
}

const Accounts: React.FC = () => {
    const navigate = useNavigate();
    const [tab, setTab] = useState<'receivable' | 'payable'>('receivable');
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
    const [paymentMethod, setPaymentMethod] = useState('微信');
    const [paymentAmount, setPaymentAmount] = useState<number>(0);
    const [receivables, setReceivables] = useState<Transaction[]>([]);
    const [payables, setPayables] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);

    // 获取应收应付数据
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [receivablesData, payablesData] = await Promise.all([
                    accountApi.getAllReceivables ? accountApi.getAllReceivables() : Promise.resolve([]),
                    accountApi.getAllPayables ? accountApi.getAllPayables() : Promise.resolve([])
                ]);
                console.log('应收账款数据:', receivablesData);
                console.log('应付账款数据:', payablesData);
                setReceivables(receivablesData);
                setPayables(payablesData);
            } catch (error) {
                console.error('获取应收应付数据失败:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const handlePayment = async () => {
        if (!selectedTransaction) return;
        
        try {
            if (tab === 'receivable') {
                await accountApi.payReceivable?.(selectedTransaction.id, paymentMethod, paymentAmount);
            } else {
                await accountApi.payPayable?.(selectedTransaction.id, paymentMethod, paymentAmount);
            }
            alert('操作成功！');
            setSelectedTransaction(null);
            // 重新加载数据
            const [receivablesData, payablesData] = await Promise.all([
                accountApi.getAllReceivables ? accountApi.getAllReceivables() : Promise.resolve([]),
                accountApi.getAllPayables ? accountApi.getAllPayables() : Promise.resolve([])
            ]);
            setReceivables(receivablesData);
            setPayables(payablesData);
        } catch (error) {
            console.error('支付失败:', error);
            // 检查是否是余额不足的错误
            if (error instanceof Error && error.message.includes('Insufficient balance')) {
                alert('该账户余额不足');
            } else if (typeof error === 'object' && error !== null && 'message' in error) {
                const errorMessage = String(error.message);
                if (errorMessage.includes('Insufficient balance')) {
                    alert('该账户余额不足');
                } else {
                    alert('操作失败，请重试');
                }
            } else {
                alert('操作失败，请重试');
            }
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('zh-CN');
    };

    return (
        <div className="min-h-screen bg-dark-bg text-white flex flex-col relative">
            <header className="sticky top-0 z-40 glass border-b border-white/5 p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                     <button onClick={() => navigate(-1)}><span className="material-symbols-outlined">arrow_back_ios_new</span></button>
                     <h1 className="text-lg font-bold">应收应付管理</h1>
                </div>
                <button className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center">
                    <span className="material-symbols-outlined text-xl">add</span>
                </button>
            </header>

            {/* Tabs */}
            <div className="px-4 pt-4">
                <div className="flex gap-6 border-b border-white/10">
                    <button onClick={() => setTab('receivable')} className={`pb-3 text-sm font-bold relative ${tab === 'receivable' ? 'text-primary' : 'text-gray-500'}`}>
                        客户挂账 (应收)
                        {tab === 'receivable' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t-full"></div>}
                    </button>
                    <button onClick={() => setTab('payable')} className={`pb-3 text-sm font-bold relative ${tab === 'payable' ? 'text-primary' : 'text-gray-500'}`}>
                        供应商欠款 (应付)
                        {tab === 'payable' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t-full"></div>}
                    </button>
                </div>
            </div>

            {/* Search */}
            <div className="p-4">
                <div className="relative">
                     <span className="material-symbols-outlined absolute left-3 top-2.5 text-gray-500">search</span>
                     <input type="text" placeholder={`搜索${tab === 'receivable' ? '客户姓名' : '供应商'}...`} className="w-full bg-dark-lighter border-none rounded-lg pl-10 py-2.5 text-sm text-white placeholder-gray-500 focus:ring-1 focus:ring-primary" />
                </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto px-4 pb-20 space-y-3">
                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <span className="material-symbols-outlined text-4xl text-gray-500 animate-spin">sync</span>
                    </div>
                ) : tab === 'receivable' ? (
                    receivables.length > 0 ? (
                        receivables.map((item) => (
                            <div key={item.id} className="bg-dark-card p-4 rounded-xl border-l-4 border-status-red flex justify-between items-center">
                                <div>
                                    <h4 className="font-bold text-lg">{item.customerName}</h4>
                                    {item.category && <p className="text-xs text-gray-400 mt-1">分类: {item.category}</p>}
                                    {item.description && <p className="text-xs text-gray-500 mt-1">备注: {item.description}</p>}
                                    <p className="text-xs text-gray-500 mt-1">最后挂账: {formatDate(item.createdAt)}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xl font-black text-status-red">¥{(item.remainingAmount || item.amount).toFixed(2)}</p>
                                    <button 
                                    onClick={() => {
                                        setSelectedTransaction(item);
                                        setPaymentAmount(item.remainingAmount || item.amount);
                                    }}
                                    className="mt-1 px-3 py-1 bg-status-red/10 text-status-red text-xs font-bold rounded-full border border-status-red/20 active:scale-95 transition-transform"
                                >
                                    去收款
                                </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                            <span className="material-symbols-outlined text-4xl mb-2">account_balance_wallet</span>
                            <p className="text-sm font-bold">暂无应收账款</p>
                        </div>
                    )
                ) : (
                    payables.length > 0 ? (
                        payables.map((item) => (
                            <div key={item.id} className="bg-dark-card p-4 rounded-xl border-l-4 border-status-yellow flex justify-between items-center">
                                <div>
                                    <h4 className="font-bold text-lg">{item.customerName}</h4>
                                    {item.category && <p className="text-xs text-gray-400 mt-1">分类: {item.category}</p>}
                                    {item.description && <p className="text-xs text-gray-500 mt-1">备注: {item.description}</p>}
                                    <p className="text-xs text-gray-500 mt-1">进货日期: {formatDate(item.createdAt)}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xl font-black text-status-yellow">¥{(item.remainingAmount || item.amount).toFixed(2)}</p>
                                    <button 
                                    onClick={() => {
                                        setSelectedTransaction(item);
                                        setPaymentAmount(item.remainingAmount || item.amount);
                                    }}
                                    className="mt-1 px-3 py-1 bg-status-yellow/10 text-status-yellow text-xs font-bold rounded-full border border-status-yellow/20 active:scale-95 transition-transform"
                                >
                                    去还款
                                </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                            <span className="material-symbols-outlined text-4xl mb-2">account_balance_wallet</span>
                            <p className="text-sm font-bold">暂无应付账款</p>
                        </div>
                    )
                )}
            </div>

            {/* Action Sheet / Modal */}
            {selectedTransaction && (
                <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
                    <div 
                        className="w-full sm:w-[400px] bg-dark-card rounded-t-3xl sm:rounded-3xl p-6 border-t sm:border border-white/10 shadow-2xl animate-in slide-in-from-bottom-10 duration-300"
                        onClick={(e) => e.stopPropagation()}
                    >
                         <div className="flex justify-between items-center mb-6">
                             <h3 className="text-xl font-bold">{tab === 'receivable' ? '收款结算' : '欠款支付'}</h3>
                             <button onClick={() => setSelectedTransaction(null)} className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10">
                                 <span className="material-symbols-outlined">close</span>
                             </button>
                         </div>
            
                         <div className="bg-dark-lighter p-4 rounded-2xl mb-6 border border-white/5">
                             <div className="flex justify-between items-center mb-4">
                                 <span className="text-sm text-gray-500">{tab === 'receivable' ? '客户' : '供应商'}</span>
                                 <span className="font-bold">{selectedTransaction.customerName}</span>
                             </div>
                             <div className="flex justify-between items-end mb-2">
                                 <span className="text-sm text-gray-500 pb-1">总金额</span>
                                 <span className={`text-xl font-black ${tab === 'receivable' ? 'text-status-red' : 'text-status-yellow'}`}>
                                     ¥{selectedTransaction.amount.toFixed(2)}
                                 </span>
                             </div>
                             <div className="flex justify-between items-end">
                                 <span className="text-sm text-gray-500 pb-1">剩余金额</span>
                                 <span className={`text-2xl font-black ${tab === 'receivable' ? 'text-status-red' : 'text-status-yellow'}`}>
                                     ¥{(selectedTransaction.remainingAmount || selectedTransaction.amount).toFixed(2)}
                                 </span>
                             </div>
                         </div>
             
                         <div className="space-y-4 mb-8">
                            <div>
                                <label className="text-xs text-gray-500 font-bold uppercase ml-1 block mb-2">本次{tab === 'receivable' ? '收款' : '支付'}金额</label>
                                <div className="bg-dark-bg border border-white/10 rounded-xl px-4 py-3 flex items-center gap-2 focus-within:border-primary/50 transition-colors">
                                    <span className="text-xl font-bold">¥</span>
                                    <input 
                                        type="number" 
                                        min="0"
                                        step="0.01"
                                        value={paymentAmount} 
                                        onChange={(e) => setPaymentAmount(parseFloat(e.target.value) || 0)}
                                        className="bg-transparent w-full text-xl font-bold outline-none" 
                                        onKeyDown={(e) => (e.key === '-' || e.key === 'e') && e.preventDefault()}
                                    />
                                </div>
                            </div>
                            
                            <div>
                                <label className="text-xs text-gray-500 font-bold uppercase ml-1 block mb-2">{tab === 'receivable' ? '收款' : '付款'}方式</label>
                                <div className="grid grid-cols-4 gap-2">
                                    {['微信', '支付宝', '现金', '银行卡'].map((method) => (
                                        <button
                                            key={method}
                                            onClick={() => setPaymentMethod(method)}
                                            className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                                                paymentMethod === method
                                                ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20'
                                                : 'bg-dark-bg border-white/10 text-gray-400 hover:bg-white/5'
                                            }`}
                                        >
                                            {method}
                                        </button>
                                    ))}
                                </div>
                            </div>
                         </div>
            
                         <button 
                             onClick={handlePayment}
                             className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 active:scale-95 transition-transform shadow-lg ${
                                 tab === 'receivable' 
                                 ? 'bg-status-red text-white shadow-status-red/20' 
                                 : 'bg-status-yellow text-black shadow-status-yellow/20'
                             }`}
                         >
                             <span className="material-symbols-outlined">check_circle</span>
                             确认{tab === 'receivable' ? '收款' : '还款'}
                         </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Accounts;