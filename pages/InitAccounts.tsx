import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { accountApi } from '../api';

const InitAccounts: React.FC = () => {
    const navigate = useNavigate();
    const [cashAmount, setCashAmount] = useState<number>(0);
    const [wechatAmount, setWechatAmount] = useState<number>(0);
    const [alipayAmount, setAlipayAmount] = useState<number>(0);
    const [bankAmount, setBankAmount] = useState<number>(0);
    const [loading, setLoading] = useState<boolean>(false);

    const handleInitAccounts = async () => {
        try {
            setLoading(true);
            await accountApi.initAccounts(cashAmount, wechatAmount, alipayAmount, bankAmount);
            alert('初始金额设置成功');
            navigate('/management');
        } catch (error) {
            console.error('初始化账户失败:', error);
            alert('操作失败，账户可能已初始化');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen pb-24 bg-dark-bg text-white">
            <header className="sticky top-0 z-40 glass border-b border-white/5 p-4 flex items-center justify-between">
                <button onClick={() => navigate(-1)}><span className="material-symbols-outlined">arrow_back_ios_new</span></button>
                <h2 className="font-bold">初始金额设置</h2>
                <div className="w-6"></div>
            </header>

            <div className="p-4 space-y-6">
                <div className="bg-primary/10 border border-primary/30 rounded-2xl p-4">
                    <div className="flex justify-between items-center mb-3">
                        <div className="flex items-center gap-2 font-bold">
                            <span className="material-symbols-outlined text-primary">account_balance</span>
                            <h3>账户初始金额设置</h3>
                        </div>
                        <span className="bg-primary text-[10px] px-2 py-0.5 rounded font-bold">限设一次</span>
                    </div>
                    <p className="text-sm text-gray-400 mb-4">请设置各账户的初始余额，设置后不可修改</p>

                    <div className="space-y-4">
                        <div className="flex items-center bg-dark-bg px-4 py-3 rounded-xl border border-white/5 focus-within:border-primary/50 transition-colors">
                            <span className="text-xs font-bold w-24 text-gray-400">现金</span>
                            <input 
                                type="number" 
                                min="0" 
                                step="0.01"
                                value={cashAmount}
                                onChange={(e) => setCashAmount(parseFloat(e.target.value) || 0)}
                                className="bg-transparent flex-1 text-right text-lg font-bold outline-none"
                                placeholder="0.00"
                            />
                        </div>

                        <div className="flex items-center bg-dark-bg px-4 py-3 rounded-xl border border-white/5 focus-within:border-primary/50 transition-colors">
                            <span className="text-xs font-bold w-24 text-gray-400">微信</span>
                            <input 
                                type="number" 
                                min="0" 
                                step="0.01"
                                value={wechatAmount}
                                onChange={(e) => setWechatAmount(parseFloat(e.target.value) || 0)}
                                className="bg-transparent flex-1 text-right text-lg font-bold outline-none"
                                placeholder="0.00"
                            />
                        </div>

                        <div className="flex items-center bg-dark-bg px-4 py-3 rounded-xl border border-white/5 focus-within:border-primary/50 transition-colors">
                            <span className="text-xs font-bold w-24 text-gray-400">支付宝</span>
                            <input 
                                type="number" 
                                min="0" 
                                step="0.01"
                                value={alipayAmount}
                                onChange={(e) => setAlipayAmount(parseFloat(e.target.value) || 0)}
                                className="bg-transparent flex-1 text-right text-lg font-bold outline-none"
                                placeholder="0.00"
                            />
                        </div>

                        <div className="flex items-center bg-dark-bg px-4 py-3 rounded-xl border border-white/5 focus-within:border-primary/50 transition-colors">
                            <span className="text-xs font-bold w-24 text-gray-400">银行卡</span>
                            <input 
                                type="number" 
                                min="0" 
                                step="0.01"
                                value={bankAmount}
                                onChange={(e) => setBankAmount(parseFloat(e.target.value) || 0)}
                                className="bg-transparent flex-1 text-right text-lg font-bold outline-none"
                                placeholder="0.00"
                            />
                        </div>
                    </div>

                    <button 
                        disabled={loading}
                        className={`w-full bg-primary py-3 rounded-xl text-sm font-bold active:scale-95 transition-transform shadow-lg shadow-primary/20 mt-6 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`} 
                        onClick={handleInitAccounts}
                    >
                        {loading ? '设置中...' : '确认并锁定初始金额'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default InitAccounts;