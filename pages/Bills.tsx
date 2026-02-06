import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { orderApi } from '../api';

interface Order {
  id: number;
  tableId: number;
  tableName: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  items: {
    id: number;
    dishName: string;
    quantity: number;
    unitPrice: number;
  }[];
}

// Sub-component: History Bill Center
export const HistoryBills: React.FC = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('今日');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCalendar, setShowCalendar] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // 获取订单列表
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const ordersData = await orderApi.getAllOrders();
        // 按创建时间倒序排序
        const sortedOrders = ordersData.sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setOrders(sortedOrders);
      } catch (error) {
        console.error('获取订单失败:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  const formatFullDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PAID':
        return 'text-green-500 bg-green-500/10 border-green-500/20';
      case 'UNPAID':
        return 'text-white bg-primary shadow-lg shadow-primary/20';
      default:
        return 'text-gray-400 bg-gray-500/10 border-gray-500/20';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'PAID':
        return '已结清';
      case 'PENDING':
        return '进行中';
      case 'UNPAID':
        return '挂账';
      default:
        return status;
    }
  };

  // 日期过滤逻辑
  const filteredOrders = orders.filter(order => {
    const orderDate = new Date(order.createdAt);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    switch (filter) {
      case '今日':
        // 只显示今天的订单
        return orderDate >= today;
      case '昨日':
        // 只显示昨天的订单
        return orderDate >= yesterday && orderDate < today;
      case '自定义时间':
        // 显示自定义时间范围内的订单
        if (!startDate || !endDate) {
          return true; // 如果没有选择日期，显示所有订单
        }
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        return orderDate >= start && orderDate <= end;
      default:
        return true;
    }
  });

  const totalAmount = filteredOrders.reduce((sum, order) => sum + (order.finalAmount || order.totalAmount), 0);

  return (
    <div className="min-h-screen pb-24 bg-dark-bg text-white">
      <header className="sticky top-0 z-40 glass border-b border-white/5 p-4 flex items-center justify-center">
        <h2 className="font-bold">历史订单</h2>
      </header>
      
      <div className="p-4 space-y-4">
        <div className="flex gap-3 overflow-x-auto no-scrollbar">
            {['今日', '昨日', '自定义时间'].map((t, i) => (
                <button 
                    key={t} 
                    onClick={() => {
                        if (t === '自定义时间') {
                            setShowCalendar(true);
                        } else {
                            setFilter(t);
                        }
                    }}
                    className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap flex items-center gap-1 transition-colors ${filter === t ? 'bg-primary text-white' : 'bg-dark-lighter text-gray-400'}`}
                >
                    <span className="material-symbols-outlined text-base">{i===0?'calendar_today': i===1?'history':'date_range'}</span>
                    {t}
                </button>
            ))}
        </div>

        {/* 日历选择组件 */}
        {showCalendar && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className="bg-dark-card rounded-xl p-6 w-full max-w-md">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold">选择时间范围</h3>
                        <button 
                            onClick={() => setShowCalendar(false)}
                            className="text-gray-500 hover:text-white"
                        >
                            <span className="material-symbols-outlined">close</span>
                        </button>
                    </div>
                    
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">开始日期</label>
                            <input 
                                type="date" 
                                className="w-full bg-dark-lighter border border-white/5 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                            />
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">结束日期</label>
                            <input 
                                type="date" 
                                className="w-full bg-dark-lighter border border-white/5 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                            />
                        </div>
                    </div>
                    
                    <div className="flex gap-3 mt-6">
                        <button 
                            onClick={() => setShowCalendar(false)}
                            className="flex-1 py-2.5 bg-dark-lighter rounded-lg text-sm font-medium hover:bg-white/10 transition-colors"
                        >
                            取消
                        </button>
                        <button 
                            onClick={() => {
                                setFilter('自定义时间');
                                setShowCalendar(false);
                            }}
                            className="flex-1 py-2.5 bg-primary rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
                        >
                            确认
                        </button>
                    </div>
                </div>
            </div>
        )}

        <div className="grid grid-cols-2 gap-4">
            <div className="bg-dark-lighter p-4 rounded-xl border border-white/5">
                <div className="flex items-center gap-2 text-primary mb-2">
                    <span className="material-symbols-outlined text-sm">receipt_long</span>
                    <span className="text-xs text-gray-400">账单数</span>
                </div>
                <p className="text-2xl font-bold">{filteredOrders.length}</p>
            </div>
            <div className="bg-dark-lighter p-4 rounded-xl border border-white/5">
                <div className="flex items-center gap-2 text-primary mb-2">
                    <span className="material-symbols-outlined text-sm">payments</span>
                    <span className="text-xs text-gray-400">总实收</span>
                </div>
                <p className="text-2xl font-bold">¥{totalAmount.toFixed(2)}</p>
            </div>
        </div>

        <div className="flex justify-between items-center pt-2">
            <h3 className="font-bold text-lg">订单列表</h3>
            <div className="flex gap-4 text-gray-500">
                <button><span className="material-symbols-outlined">sort</span></button>
                <button><span className="material-symbols-outlined">filter_list</span></button>
            </div>
        </div>

        {loading ? (
            <div className="flex items-center justify-center h-64">
                <span className="material-symbols-outlined text-4xl text-gray-500 animate-spin">sync</span>
            </div>
        ) : filteredOrders.length > 0 ? (
            <div className="space-y-3">
                {filteredOrders.map((order) => (
                    <div 
                        key={order.id} 
                        onClick={() => navigate('/bill-detail', { state: { order } })} 
                        className="bg-dark-lighter rounded-xl p-4 border border-white/5 active:border-primary/50 transition-colors cursor-pointer"
                    >
                        <div className="flex justify-between items-start mb-3">
                            <div>
                                <span className="text-[10px] text-primary font-bold uppercase tracking-wider block mb-1">订单</span>
                                <h4 className="text-xl font-bold">桌号: {order.tableName}</h4>
                            </div>
                            <span className={`text-xs font-bold px-3 py-1 rounded-full border border-transparent ${getStatusColor(order.status)}`}>
                                {getStatusText(order.status)}
                            </span>
                        </div>
                        <div className="border-t border-white/5 pt-3 space-y-2">
                            <div className="flex justify-between text-sm text-gray-500">
                                <span className="flex items-center gap-1">
                                    <span className="material-symbols-outlined text-sm">schedule</span>
                                    {formatFullDate(order.createdAt)} {formatDate(order.createdAt)}
                                </span>
                                <span>单号: {order.id}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-400">{order.items.length}件商品</span>
                                <span className="text-xl font-bold">¥{(order.finalAmount || order.totalAmount).toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        ) : (
            <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                <span className="material-symbols-outlined text-4xl mb-2">receipt</span>
                <p className="text-sm font-bold">暂无{filter === '今日' ? '今日' : filter === '昨日' ? '昨日' : ''}订单</p>
            </div>
        )}
        
        <div className="py-8 text-center opacity-20">
             <span className="material-symbols-outlined text-6xl mb-2">receipt</span>
             <p>已经到底了</p>
        </div>
      </div>
    </div>
  );
};

// Sub-component: Bill Detail
export const BillDetail: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const orderData = location.state?.order;
    const isSettled = orderData?.status === 'PAID';
    
    const [selectedPayment, setSelectedPayment] = useState('微信支付');
    const [hasDiscount, setHasDiscount] = useState(false);
    const [discountValue, setDiscountValue] = useState('');
    const [customerName, setCustomerName] = useState('');

    const baseAmount = orderData?.totalAmount || 0;
    const orderDiscount = orderData?.discount || 0;
    const finalAmount = orderData?.finalAmount || baseAmount;
    
    const displayDiscount = (isSettled || orderData?.status === 'UNPAID') ? orderDiscount : (discountValue ? parseFloat(discountValue) : 0);
    const displayFinalAmount = (isSettled || orderData?.status === 'UNPAID') ? finalAmount : (discountValue ? (baseAmount - parseFloat(discountValue)).toFixed(2) : baseAmount.toFixed(2));

    const handlePayment = async () => {
        if (!orderData || isSettled) return;
        
        if (selectedPayment === '挂账' && (!customerName || customerName.trim() === '')) {
            alert('请输入客户名称');
            return;
        }
        
        try {
            await orderApi.payOrder(orderData.id, {
                paymentMethod: selectedPayment,
                discount: discountValue ? parseFloat(discountValue) : null,
                customerName: selectedPayment === '挂账' ? customerName : null
            });
            alert('支付成功！');
            navigate('/bills');
        } catch (error) {
            console.error('支付失败:', error);
            alert('支付失败，请重试');
        }
    };

    return (
        <div className="min-h-screen pb-safe bg-dark-bg text-white flex flex-col">
             <header className="sticky top-0 z-40 glass border-b border-white/10 p-4 flex justify-between items-center">
                 <div className="flex items-center gap-3">
                     <button onClick={() => navigate(-1)}><span className="material-symbols-outlined">arrow_back_ios_new</span></button>
                     <h1 className="text-lg font-bold">订单详情</h1>
                 </div>
                 <div className="bg-primary/10 px-3 py-1 rounded-full">
                     <span className="text-primary font-bold text-sm">{orderData?.tableName || '01 号桌'}</span>
                 </div>
            </header>

            <main className="flex-1 overflow-y-auto pb-6">
                <section className="p-4">
                    <div className="bg-dark-card rounded-3xl p-5 shadow-sm border border-white/5">
                        <div className="flex justify-between items-center mb-4 border-b border-white/5 pb-3">
                            <h3 className="font-bold text-lg">订单详情</h3>
                            <span className="text-xs text-gray-500">下单时间: {orderData?.createdAt ? new Date(orderData.createdAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) : '18:32'}</span>
                        </div>
                        <div className="space-y-4">
                            {orderData?.items?.map((item, i) => (
                                <div key={i} className="flex justify-between items-center">
                                    <div className="flex-1">
                                        <p className="font-medium">{item.dishName}</p>
                                        <p className="text-xs text-gray-500">x {item.quantity}</p>
                                    </div>
                                    <span className="font-bold">¥{(item.quantity * item.unitPrice).toFixed(2)}</span>
                                </div>
                            )) || (
                                <div className="text-center text-gray-500 py-8">
                                    <span className="material-symbols-outlined text-4xl mb-2">restaurant</span>
                                    <p>暂无订单详情</p>
                                </div>
                            )}
                        </div>
                        <div className="mt-6 pt-4 border-t border-dashed border-white/10 space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">订单金额</span>
                                <span className="font-medium">¥{baseAmount.toFixed(2)}</span>
                            </div>
                            
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">折扣金额</span>
                                <span className="font-medium text-red-400">-¥{displayDiscount.toFixed(2)}</span>
                            </div>
                            
                            <div className="flex justify-between text-sm pt-2 border-t border-white/5">
                                <span className="text-gray-500 font-bold">应收金额</span>
                                <span className="font-bold text-primary">¥{displayFinalAmount}</span>
                            </div>
                            
                            {!isSettled && orderData?.status !== 'UNPAID' ? (
                                !hasDiscount ? (
                                    <button 
                                        onClick={() => setHasDiscount(true)}
                                        className="w-full py-2 text-xs text-primary font-bold border border-dashed border-primary/30 rounded-lg hover:bg-primary/5 transition-colors"
                                    >
                                        + 添加折扣/抹零
                                    </button>
                                ) : (
                                    <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-gray-500">折扣/优惠</span>
                                            <div className="flex items-center gap-2">
                                                <input 
                                                    type="number" 
                                                    min="0"
                                                    placeholder="0.00"
                                                    className="w-20 bg-dark-bg border border-white/10 rounded px-2 py-1 text-right text-sm outline-none focus:border-primary/50"
                                                    value={discountValue}
                                                    onChange={e => {
                                                        const val = e.target.value;
                                                        if (val === '' || parseFloat(val) >= 0) setDiscountValue(val);
                                                    }}
                                                    onKeyDown={(e) => (e.key === '-' || e.key === 'e') && e.preventDefault()}
                                                />
                                                <button onClick={() => setHasDiscount(false)} className="text-gray-500 hover:text-white"><span className="material-symbols-outlined text-sm">close</span></button>
                                            </div>
                                        </div>
                                    </div>
                                )
                            ) : (
                                <div className="flex justify-between text-sm pt-2 border-t border-white/5">
                                   <span className="text-gray-500">订单状态</span>
                                   <span className="font-bold text-green-500">{orderData?.status === 'PAID' ? '已结清' : orderData?.status === 'UNPAID' ? '挂账' : '进行中'}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {!isSettled && (
                    <section className="p-4 pt-0">
                        <h3 className="text-sm font-bold text-gray-400 mb-3 px-1 uppercase tracking-wider">选择支付方式</h3>
                        <div className="grid grid-cols-2 gap-3">
                             {[
                                 {n:'微信支付', icon:'chat', color:'bg-[#07c160]'},
                                 {n:'支付宝', icon:'account_balance_wallet', color:'bg-[#1677ff]'},
                                 {n:'现金支付', icon:'payments', color:'bg-slate-700'},
                                 {n:'挂账', icon:'pending_actions', color:'bg-amber-500'}
                             ].map((p,i) => (
                                 <div 
                                    key={i} 
                                    onClick={() => setSelectedPayment(p.n)}
                                    className={`flex flex-col items-center justify-center p-4 bg-dark-card rounded-2xl border-2 transition-all cursor-pointer ${selectedPayment === p.n ? 'border-primary bg-primary/5' : 'border-transparent'}`}
                                 >
                                     <div className={`w-10 h-10 ${p.color} rounded-full flex items-center justify-center mb-2`}>
                                         <span className="material-symbols-outlined text-xl icon-filled">{p.icon}</span>
                                     </div>
                                     <span className="text-sm font-bold">{p.n}</span>
                                 </div>
                             ))}
                        </div>
                    </section>
                )}

                {selectedPayment === '挂账' && !isSettled && (
                    <section className="p-4 pt-0">
                        <div className="bg-dark-card rounded-2xl p-4 border border-white/5">
                            <label className="text-sm font-bold text-gray-400 mb-2 block">客户名称</label>
                            <input 
                                type="text"
                                placeholder="请输入客户名称"
                                className="w-full bg-dark-bg border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-primary/50 transition-colors"
                                value={customerName}
                                onChange={e => setCustomerName(e.target.value)}
                            />
                        </div>
                    </section>
                )}

                <section className="p-4 mt-2">
                     <div className="bg-dark-card/50 rounded-3xl p-6 border border-white/5 space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-400">订单金额</span>
                            <span className="text-xl font-bold">¥{baseAmount.toFixed(2)}</span>
                        </div>
                        
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-400">折扣金额</span>
                            <span className="text-xl font-bold text-red-400">-¥{displayDiscount.toFixed(2)}</span>
                        </div>
                        
                        <div className="flex justify-between items-end pt-2 border-t border-white/5">
                            <div>
                                <p className="text-xs text-gray-400 font-medium mb-1">{isSettled || orderData?.status === 'UNPAID' ? '实收金额' : '应收金额'}</p>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-xl font-bold text-primary">¥</span>
                                    <span className="text-4xl font-black text-primary tracking-tight">
                                        {displayFinalAmount}
                                    </span>
                                </div>
                            </div>
                            
                            {!isSettled && orderData?.status !== 'UNPAID' ? (
                                <button 
                                    onClick={handlePayment}
                                    className="bg-primary hover:bg-primary-hover text-white h-14 px-10 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-primary/30 active:scale-95 transition-transform"
                                >
                                    <span className="text-lg font-bold">确认收款</span>
                                    <span className="material-symbols-outlined">check_circle</span>
                                </button>
                            ) : (
                                <button 
                                    onClick={() => alert('小票打印中...')}
                                    className="bg-white/10 hover:bg-white/20 text-white h-14 px-10 rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-transform"
                                >
                                    <span className="text-lg font-bold">打印小票</span>
                                    <span className="material-symbols-outlined">print</span>
                                </button>
                            )}
                        </div>
                    </div>
                </section>
            </main>
        </div>
    )
}
