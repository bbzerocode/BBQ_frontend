import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { dishApi, orderApi } from '../api';

interface Dish {
  id: number;
  name: string;
  price: number;
  category: string;
  image?: string;
  stock: number;
  status: string;
}

interface Order {
  id: number;
  tableId: number;
  tableName: string;
  orderNo: string;
  status: string;
  totalAmount: number;
  discount: number;
  finalAmount: number;
  paymentMethod: string | null;
  items: {
    id: number;
    dishId: number;
    dishName: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }[];
}

const Ordering: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const tableData = location.state?.table;
  
  const [activeCategory, setActiveCategory] = useState('荤菜');
  const [cart, setCart] = useState<{[key: string]: number}>({});
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [existingOrder, setExistingOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [paying, setPaying] = useState(false);

  const isOccupied = tableData?.status === 'OCCUPIED';

  // 获取所有菜品
  useEffect(() => {
    const fetchDishes = async () => {
      try {
        setLoading(true);
        const fetchedDishes = await dishApi.getAllDishes();
        setDishes(fetchedDishes);
      } catch (error) {
        console.error('获取菜品失败:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDishes();
  }, []);

  // 如果桌位是用餐中，获取现有订单
  useEffect(() => {
    const fetchExistingOrder = async () => {
      if (isOccupied && tableData?.id) {
        try {
          const orders = await orderApi.getOrdersByTableId(tableData.id);
          const pendingOrder = orders.find((o: Order) => o.status === 'PENDING');
          if (pendingOrder) {
            setExistingOrder(pendingOrder);
            // 加菜时不加载已点菜品到购物车，只显示订单信息
            setCart({});
          }
        } catch (error) {
          console.error('获取订单失败:', error);
        }
      }
    };

    fetchExistingOrder();
  }, [isOccupied, tableData?.id]);

  const updateCart = (name: string, delta: number) => {
    setCart(prev => {
      const current = prev[name] || 0;
      const next = Math.max(0, current + delta);
      if (next === 0) {
        const { [name]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [name]: next };
    });
  };

  const activeDishes = dishes.filter(d => d.category === activeCategory);
  const totalCount: number = (Object.values(cart) as number[]).reduce((a, b) => a + b, 0);
  const totalPrice = Object.entries(cart).reduce((sum, [name, count]) => {
    const dish = dishes.find(d => d.name === name);
    return sum + (dish ? dish.price * (count as number) : 0);
  }, 0);

  const categories = ['全部', ...Array.from(new Set(dishes.map(d => d.category)))];
  const displayCategories = categories.length > 1 ? categories.slice(1) : ['荤菜', '素菜', '爆炒', '主食', '酒水', '其他'];

  // 加菜功能
  const handleAddDishes = async () => {
    if (!tableData) {
      alert('请先选择桌位');
      return;
    }

    if (totalCount === 0) {
      alert('请先选择菜品');
      return;
    }

    try {
      setSubmitting(true);

      const orderItems = Object.entries(cart).map(([name, count]) => {
        const dish = dishes.find(d => d.name === name);
        return {
          dishId: dish?.id || 0,
          quantity: count as number
        };
      });

      console.log('发送订单数据:', {
        tableId: tableData.id,
        items: orderItems
      });

      if (!tableData.id || tableData.id === 0) {
        throw new Error('桌位ID无效');
      }

      const invalidItems = orderItems.filter(item => !item.dishId || item.dishId === 0);
      if (invalidItems.length > 0) {
        throw new Error('存在无效的菜品ID');
      }

      let order;
      if (isOccupied && existingOrder) {
        // 加菜：向现有订单添加菜品
        console.log('加菜 - 订单ID:', existingOrder.id);
        console.log('加菜 - 菜品列表:', orderItems);
        console.log('加菜 - 请求数据:', JSON.stringify({ items: orderItems }));
        order = await orderApi.addItems(existingOrder.id, orderItems);
        alert('加菜成功！');
      } else {
        // 新订单：创建新订单
        order = await orderApi.createOrder({
          tableId: tableData.id,
          items: orderItems
        });
        alert('订单已提交厨房！');
      }

      setCart({});
      
      // 刷新订单数据
      if (isOccupied) {
        const orders = await orderApi.getOrdersByTableId(tableData.id);
        const pendingOrder = orders.find((o: Order) => o.status === 'PENDING');
        if (pendingOrder) {
          setExistingOrder(pendingOrder);
        }
      } else {
        navigate('/bill-detail', { state: { order } });
      }
    } catch (error) {
      console.error('下单失败:', error);
      alert(`下单失败: ${error instanceof Error ? error.message : '请重试'}`);
    } finally {
      setSubmitting(false);
    }
  };

  // 结账功能
  const handlePay = async () => {
    if (!existingOrder) {
      alert('没有待结账的订单');
      return;
    }

    try {
      setPaying(true);
      navigate('/bill-detail', { state: { order: existingOrder } });
    } catch (error) {
      console.error('跳转失败:', error);
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-dark-bg text-white">
        <header className="sticky top-0 z-40 glass border-b border-white/10 p-4 flex justify-between items-center">
             <div className="flex items-center gap-3">
                 <button onClick={() => navigate('/')}><span className="material-symbols-outlined">arrow_back_ios_new</span></button>
                 <div>
                     <h1 className="text-lg font-bold">桌位: {tableData?.name || '01'}</h1>
                     <div className={`flex items-center gap-1 text-xs font-bold ${
                       isOccupied ? 'text-status-red' : 'text-status-green'
                     }`}>
                         <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                           isOccupied ? 'bg-status-red' : 'bg-status-green'
                         }`}></span>
                         {isOccupied ? '用餐中' : '空闲'}
                     </div>
                 </div>
             </div>
             <div className="flex gap-2">
                 <button className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10"><span className="material-symbols-outlined text-lg">search</span></button>
                 <button className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10"><span className="material-symbols-outlined text-lg">history</span></button>
             </div>
        </header>

        {isOccupied && existingOrder && (
          <div className="bg-status-red/10 border-b border-status-red/20 p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-status-red">receipt_long</span>
                <span className="text-sm font-bold text-status-red">当前订单: {existingOrder.orderNo}</span>
              </div>
              <span className="text-sm font-bold text-status-red">¥{(existingOrder.finalAmount || existingOrder.totalAmount).toFixed(2)}</span>
            </div>
          </div>
        )}

        <div className="flex flex-1 overflow-hidden">
            <aside className="w-20 bg-dark-card border-r border-white/5 fixed top-[73px] bottom-0 left-0 z-30">
                <div className="h-full flex flex-col">
                    {displayCategories.map((item) => (
                        <button 
                            key={item} 
                            onClick={() => setActiveCategory(item)}
                            className={`w-full py-5 text-sm font-medium transition-colors relative ${activeCategory === item ? 'bg-dark-bg text-primary' : 'text-gray-500 hover:text-gray-300'}`}
                        >
                            {activeCategory === item && <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary"></div>}
                            {item}
                        </button>
                    ))}
                </div>
            </aside>

            <main className="flex-1 overflow-y-auto p-4 pb-44 ml-20">
                <h3 className="text-sm font-bold text-gray-400 mb-4 uppercase tracking-wider">{activeCategory}</h3>
                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <span className="material-symbols-outlined text-4xl text-gray-500 animate-spin">sync</span>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {activeDishes.map((dish) => (
                            <div key={dish.id} className="bg-dark-card rounded-2xl overflow-hidden border border-white/5 flex">
                                <img 
                                    src={dish.image || `https://picsum.photos/200/200?random=${dish.id}`} 
                                    alt={dish.name} 
                                    className="w-28 h-28 object-cover" 
                                />
                                <div className="flex-1 p-3 flex flex-col justify-between">
                                    <div>
                                        <h4 className="font-bold text-base">{dish.name}</h4>
                                        <p className="text-[10px] text-gray-500 mt-1">库存: {dish.stock}</p>
                                    </div>
                                    <div className="flex justify-between items-end">
                                        <span className="text-primary font-bold text-lg">¥{dish.price.toFixed(2)}</span>
                                        <div className="flex items-center gap-3">
                                            {(cart[dish.name] || 0) > 0 ? (
                                                <>
                                                    <button 
                                                        onClick={() => updateCart(dish.name, -1)} 
                                                        className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center active:scale-90 transition-transform"
                                                    >
                                                        <span className="material-symbols-outlined text-sm">remove</span>
                                                    </button>
                                                    <span className="font-bold text-sm">{cart[dish.name]}</span>
                                                </>
                                            ) : null}
                                            <button 
                                                onClick={() => updateCart(dish.name, 1)} 
                                                className="w-6 h-6 rounded-full bg-primary flex items-center justify-center active:scale-90 transition-transform"
                                            >
                                                <span className="material-symbols-outlined text-sm">add</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>

        <div className="fixed bottom-24 left-4 right-4 z-50">
                <div className="bg-dark-lighter rounded-2xl p-3 pl-5 flex items-center justify-between border border-white/10 shadow-2xl">
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <span className="material-symbols-outlined text-3xl text-white">shopping_cart</span>
                            <span className="absolute -top-2 -right-2 bg-primary text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-dark-lighter">{totalCount}</span>
                        </div>
                        <div>
                            <p className="text-gray-400 text-[10px]">已选 {totalCount} 件</p>
                            <p className="text-xl font-bold">¥{totalPrice.toFixed(2)}</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        {isOccupied ? (
                            <>
                                {totalCount > 0 && (
                                    <button 
                                        className="px-4 py-2 bg-white/10 rounded-xl text-sm font-bold active:scale-95 transition-transform disabled:opacity-50 disabled:cursor-not-allowed" 
                                        onClick={handleAddDishes}
                                        disabled={submitting}
                                    >
                                        {submitting ? '提交中...' : '加菜'}
                                    </button>
                                )}
                                <button 
                                    className="px-4 py-2 bg-primary rounded-xl text-sm font-bold shadow-lg shadow-primary/20 active:scale-95 transition-transform" 
                                    onClick={handlePay}
                                    disabled={paying}
                                >
                                    {paying ? '跳转中...' : '结账'}
                                </button>
                            </>
                        ) : (
                            <>
                                <button 
                                    className="px-4 py-2 bg-white/10 rounded-xl text-sm font-bold active:scale-95 transition-transform disabled:opacity-50 disabled:cursor-not-allowed" 
                                    onClick={handleAddDishes}
                                    disabled={submitting}
                                >
                                    {submitting ? '提交中...' : '下单'}
                                </button>
                                <button 
                                    className="px-4 py-2 bg-primary rounded-xl text-sm font-bold shadow-lg shadow-primary/20 active:scale-95 transition-transform" 
                                    onClick={() => navigate('/bill-detail', { state: { table: tableData, cart, totalPrice } })}
                                >
                                    结账
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
    </div>
  );
};

export default Ordering;
