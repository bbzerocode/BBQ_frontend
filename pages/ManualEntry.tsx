import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { accountApi } from '../api';

const ManualEntry: React.FC = () => {
    const navigate = useNavigate();
    const [type, setType] = useState<'income' | 'expense'>('expense');
    const [amount, setAmount] = useState<string>('');
    const [paymentMethod, setPaymentMethod] = useState('现金账户');
    const [selectedCategory, setSelectedCategory] = useState<string>('');
    const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [description, setDescription] = useState<string>('');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const paymentOptions = ['现金账户', '微信','支付宝', '银行卡', '未付'];

    // Reset selected category when type changes
    useEffect(() => {
        setSelectedCategory('');
    }, [type]);

    const handleSubmit = async () => {
        if (!amount || parseFloat(amount) <= 0) {
            alert('请输入有效的金额');
            return;
        }

        if (!selectedCategory) {
            alert('请选择分类');
            return;
        }

        try {
            console.log('Submitting transaction with date:', date);
            setLoading(true);
            const result = await accountApi.createTransaction(
                type,
                parseFloat(amount),
                selectedCategory,
                paymentMethod,
                description,
                date
            );
            console.log('Transaction created successfully:', result);
            alert('收支录入成功');
            navigate(-1);
        } catch (error) {
            console.error('收支录入失败:', error);
            alert('操作失败，请重试');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-dark-bg text-white pb-10">
            <header className="sticky top-0 z-40 glass border-b border-white/5 p-4 flex items-center gap-3">
                <button onClick={() => navigate(-1)}><span className="material-symbols-outlined">arrow_back_ios_new</span></button>
                <h1 className="text-lg font-bold">收支手动录入</h1>
            </header>

            <div className="p-4 space-y-6">
                {/* Type Toggle */}
                <div className="bg-dark-lighter p-1 rounded-xl flex">
                    <button 
                        onClick={() => setType('income')}
                        className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all ${type === 'income' ? 'bg-status-green text-white shadow-lg' : 'text-gray-400'}`}
                    >
                        收入 (进账)
                    </button>
                    <button 
                        onClick={() => setType('expense')}
                        className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all ${type === 'expense' ? 'bg-status-red text-white shadow-lg' : 'text-gray-400'}`}
                    >
                        支出 (出账)
                    </button>
                </div>

                {/* Amount Input */}
                <div className="bg-dark-card rounded-2xl p-6 border border-white/5">
                    <p className="text-xs text-gray-500 font-bold uppercase mb-2">金额</p>
                    <div className="flex items-center gap-2">
                        <span className={`text-3xl font-bold ${type === 'income' ? 'text-status-green' : 'text-status-red'}`}>¥</span>
                        <input 
                            type="number" 
                            min="0"
                            placeholder="0.00" 
                            value={amount}
                            onChange={(e) => {
                                const val = e.target.value;
                                if (val === '' || parseFloat(val) >= 0) setAmount(val);
                            }}
                            className="bg-transparent text-4xl font-black w-full outline-none placeholder-white/20" 
                            autoFocus 
                            onKeyDown={(e) => (e.key === '-' || e.key === 'e') && e.preventDefault()}
                        />
                    </div>
                </div>

                {/* Categories */}
                <div>
                    <h3 className="text-sm font-bold text-gray-400 mb-3">选择分类</h3>
                    <div className="grid grid-cols-4 gap-3">
                        {(type === 'expense' ? ['原材料', '房租', '水电费', '员工工资', '设备维修', '杂项支出'] : ['营业外收入', '充值收入', '退款返还', '其他收入']).map((cat) => (
                            <button 
                                key={cat} 
                                onClick={() => setSelectedCategory(cat)}
                                className={`py-3 rounded-xl text-xs font-bold border transition-all ${
                                    selectedCategory === cat 
                                    ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' 
                                    : 'bg-dark-lighter text-gray-400 border-white/5 hover:border-primary/50 hover:bg-white/5'
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                        <button 
                            onClick={() => setSelectedCategory('自定义')}
                            className={`border-dashed border border-white/20 py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all ${
                                selectedCategory === '自定义'
                                ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20'
                                : 'bg-dark-lighter text-gray-400 hover:text-gray-200'
                            }`}
                        >
                            <span className="material-symbols-outlined text-sm">add</span> 自定义
                        </button>
                    </div>
                </div>

                {/* Form Fields */}
                <div className="space-y-4">
                    <div className="bg-dark-card rounded-xl px-4 py-3 border border-white/5 flex items-center justify-between">
                         <span className="text-sm font-bold">日期</span>
                         <input 
                            type="date" 
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="bg-transparent text-right text-gray-400 outline-none text-sm" 
                        />
                    </div>
                    
                    <div className="relative z-50">
                        <div 
                            className="bg-dark-card rounded-xl px-4 py-3 border border-white/5 flex items-center justify-between active:bg-white/5 transition-colors cursor-pointer"
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        >
                             <span className="text-sm font-bold">支付方式</span>
                             <div className="flex items-center gap-1 text-primary font-bold text-sm">
                                 {paymentMethod}
                                 <span className="material-symbols-outlined text-lg">arrow_drop_down</span>
                             </div>
                        </div>
                        
                        {isDropdownOpen && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setIsDropdownOpen(false)}></div>
                                <div className="absolute right-0 top-full mt-2 w-32 bg-white rounded-lg shadow-xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-200">
                                    {paymentOptions.map((opt) => (
                                        <button
                                            key={opt}
                                            onClick={() => {
                                                setPaymentMethod(opt);
                                                setIsDropdownOpen(false);
                                            }}
                                            className={`w-full py-3 text-center text-sm font-bold transition-colors ${
                                                paymentMethod === opt 
                                                ? 'bg-blue-400 text-white' 
                                                : 'text-primary hover:bg-gray-100'
                                            }`}
                                        >
                                            {opt}
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>

                    <div className="bg-dark-card rounded-xl px-4 py-3 border border-white/5">
                        <textarea 
                            placeholder="添加备注说明..." 
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full bg-transparent outline-none text-sm h-20 resize-none placeholder-gray-600"
                        ></textarea>
                    </div>
                </div>
            </div>

            <div className="fixed bottom-0 left-0 right-0 p-4 glass border-t border-white/5 z-30">
                <button 
                    onClick={handleSubmit}
                    disabled={loading}
                    className={`w-full h-12 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-transform ${type === 'income' ? 'bg-status-green' : 'bg-status-red'}`}
                >
                    {loading ? (
                        <>
                            <span className="material-symbols-outlined animate-spin">sync</span>
                            处理中...
                        </>
                    ) : (
                        <>
                            <span className="material-symbols-outlined">check</span>
                            确认{type === 'income' ? '入账' : '支出'}
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};

export default ManualEntry;