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

const Transactions: React.FC = () => {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const data = await accountApi.getAllTransactions?.();
      // 按时间排序，最新的在前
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

  const getTypeColor = (type: string | undefined) => {
    return type === 'INCOME' ? 'text-green-500' : 'text-red-500';
  };

  const getTypeIcon = (type: string | undefined) => {
    return type === 'INCOME' ? 'arrow_downward' : 'arrow_upward';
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

  const formatDate = (dateString: string | undefined | null) => {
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

  const filteredTransactions = transactions.filter(transaction => {
    const searchLower = searchTerm.toLowerCase();
    if (!searchLower) return true;
    
    const searchFields = [
      (transaction.category || '').toLowerCase(),
      (transaction.paymentMethod || '').toLowerCase(),
      (transaction.description || '').toLowerCase(),
      getTypeName(transaction.type).toLowerCase(),
      getPaymentMethodName(transaction.accountType, transaction.paymentMethod).toLowerCase(),
      // 支持搜索金额
      (transaction.amount || 0).toString()
    ];
    
    return searchFields.some(field => field.includes(searchLower));
  });

  const totalIncome = transactions
    .filter(t => t.type === 'INCOME')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="min-h-screen pb-24 bg-dark-bg text-white">
      <div className="p-4 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/mine')}>
            <span className="material-symbols-outlined">arrow_back_ios_new</span>
          </button>
          <h2 className="font-bold text-lg">流水记录</h2>
        </div>
        <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
          <span className="material-symbols-outlined">search</span>
        </div>
      </div>

      <div className="p-4">
        <div className="bg-dark-card rounded-xl p-4 mb-6">
          <h3 className="text-sm font-bold text-gray-400 mb-3 uppercase tracking-wider">统计概览</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 rounded-lg p-3">
              <p className="text-sm text-gray-500">总收入</p>
              <p className="text-xl font-bold text-green-500">¥{totalIncome.toFixed(2)}</p>
            </div>
            <div className="bg-white/5 rounded-lg p-3">
              <p className="text-sm text-gray-500">总支出</p>
              <p className="text-xl font-bold text-red-500">¥{totalExpense.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="mb-4">
          <div className="relative">
            <input
              type="text"
              placeholder="搜索类别、支付方式或备注"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-dark-card border border-white/5 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-primary"
            />
            <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
              <span className="material-symbols-outlined text-sm">search</span>
            </span>
          </div>
        </div>

        <h3 className="font-bold mb-4">交易记录</h3>
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <span className="material-symbols-outlined text-4xl text-gray-500 animate-spin">sync</span>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <span className="material-symbols-outlined text-4xl mb-2">receipt_long</span>
            <p>暂无流水记录</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTransactions.map((transaction) => (
              <div key={transaction.id} className="bg-dark-card rounded-xl p-4 border border-transparent hover:border-primary/30 transition-all">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full bg-white/10 flex items-center justify-center ${getTypeColor(transaction.type)}`}>
                      <span className="material-symbols-outlined">{getTypeIcon(transaction.type)}</span>
                    </div>
                    <div>
                      <h4 className="font-bold">
                        {transaction.status === 'PENDING' && transaction.type === 'INCOME' ? '应收款' : 
                         transaction.status === 'PENDING' && transaction.type === 'EXPENSE' ? '应付款' : 
                         transaction.category || '未分类'}
                      </h4>
                      <p className="text-xs text-gray-500">{getPaymentMethodName(transaction.accountType, transaction.paymentMethod)}</p>
                    </div>
                  </div>
                  <span className={`font-bold ${getTypeColor(transaction.type)}`}>
                    {(transaction.type === 'INCOME' ? '+' : '-')}{'¥'}{(transaction.amount || 0).toFixed(2)}
                  </span>
                </div>
                {(transaction.description || '').trim() && (
                  <p className="text-sm text-gray-400 mb-2">{transaction.description}</p>
                )}
                <div className="flex justify-between items-center">
                  <p className="text-xs text-gray-500">{formatDate(transaction.createdAt || transaction.date)}</p>
                  {transaction.status && transaction.status !== 'COMPLETED' && (
                    <span className="text-xs bg-yellow-500/20 text-yellow-500 px-2 py-0.5 rounded-full">
                      {transaction.status === 'PENDING' ? '待处理' : transaction.status}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Transactions;