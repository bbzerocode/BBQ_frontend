import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { dishApi } from '../api';

interface Dish {
    id: number;
    name: string;
    price: number;
    image: string;
    category: string;
    stock: number;
    status: string;
}

const DishManager: React.FC = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('全部');
    const [dishToDelete, setDishToDelete] = useState<{id: number, name: string} | null>(null);
    const [allDishes, setAllDishes] = useState<Dish[]>([]);
    const [loading, setLoading] = useState(true);

    // 获取所有菜品
    useEffect(() => {
        const fetchDishes = async () => {
            try {
                setLoading(true);
                const dishes = await dishApi.getAllDishes();
                setAllDishes(dishes);
            } catch (error) {
                console.error('获取菜品失败:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDishes();
    }, []);

    const displayedDishes = activeTab === '全部' 
        ? allDishes 
        : allDishes.filter(d => d.category === activeTab);

    // Updated categories based on user request
    const categories = ['全部', '荤菜', '素菜', '爆炒', '主食', '酒水', '其他'];

    return (
        <div className="min-h-screen bg-dark-bg text-white flex flex-col">
            <header className="sticky top-0 z-40 glass border-b border-white/5 p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                     <button 
                        onClick={() => navigate('/mine')} 
                     >
                        <span className="material-symbols-outlined">arrow_back_ios_new</span>
                     </button>
                     <h1 className="text-lg font-bold">全部菜品管理</h1>
                </div>
                <button className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center">
                    <span className="material-symbols-outlined text-xl">search</span>
                </button>
            </header>

            <div className="flex flex-1 overflow-hidden">
                {/* Sidebar Categories */}
                <aside className="w-24 bg-dark-card border-r border-white/5 overflow-y-auto no-scrollbar flex-shrink-0">
                    {categories.map((t) => (
                        <button 
                            key={t} 
                            onClick={() => setActiveTab(t)}
                            className={`w-full py-4 px-2 text-xs font-bold transition-all relative ${
                                activeTab === t 
                                ? 'bg-dark-bg text-primary' 
                                : 'text-gray-500 hover:text-gray-300'
                            }`}
                        >
                            {activeTab === t && <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary"></div>}
                            {t}
                        </button>
                    ))}
                </aside>

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto p-4 space-y-3 pb-24 relative">
                    {loading ? (
                        <div className="flex items-center justify-center h-64">
                            <span className="material-symbols-outlined text-4xl text-gray-500 animate-spin">sync</span>
                        </div>
                    ) : displayedDishes.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                            <span className="material-symbols-outlined text-4xl mb-2">restaurant_menu</span>
                            <p className="text-sm font-bold">暂无菜品</p>
                        </div>
                    ) : (
                        displayedDishes.map((dish) => (
                            <div key={dish.id} className="bg-dark-card rounded-xl p-3 flex gap-3 border border-white/5">
                                <img 
                                    src={dish.image || 'https://picsum.photos/200/200?random=' + dish.id} 
                                    alt={dish.name} 
                                    className="w-20 h-20 rounded-lg object-cover bg-gray-800 shrink-0" 
                                />
                                
                                <div className="flex-1 flex flex-col justify-between py-1">
                                    <div className="flex justify-between items-start">
                                        <h4 className="font-bold text-sm line-clamp-1">{dish.name}</h4>
                                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold whitespace-nowrap ml-2 ${
                                            dish.status === 'AVAILABLE' ? 'bg-green-500/10 text-green-500' : 
                                            dish.status === 'LOW' ? 'bg-yellow-500/10 text-yellow-500' : 
                                            'bg-red-500/10 text-red-500'
                                        }`}>
                                            {dish.status === 'AVAILABLE' ? '充足' : 
                                             dish.status === 'LOW' ? '紧张' : '售罄'}
                                        </span>
                                    </div>
                                    
                                    <div className="flex justify-between items-end">
                                        <p className="text-primary font-bold text-base">¥{dish.price.toFixed(2)}</p>
                                        <div className="flex gap-2">
                                             <button 
                                                onClick={() => navigate('/add-dish', { state: { dish } })} 
                                                className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                                             >
                                                 <span className="material-symbols-outlined text-sm">edit</span>
                                             </button>
                                             <button 
                                                onClick={() => setDishToDelete({id: dish.id, name: dish.name})}
                                                className="w-7 h-7 rounded-lg bg-red-500/10 flex items-center justify-center text-red-500 hover:bg-red-500/20 transition-colors"
                                             >
                                                 <span className="material-symbols-outlined text-sm">delete</span>
                                             </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                    {/* Spacer for bottom FAB */}
                    <div className="h-10"></div>
                </main>
            </div>

            <div className="fixed bottom-6 right-6 z-50">
                <button onClick={() => navigate('/add-dish')} className="w-14 h-14 rounded-full bg-primary text-white shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-transform">
                    <span className="material-symbols-outlined text-2xl">add</span>
                </button>
            </div>

            {/* Delete Confirmation Modal */}
            {dishToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200 p-4">
                    <div 
                        className="bg-dark-card w-full max-w-xs rounded-3xl p-6 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center text-status-red mb-4 mx-auto">
                            <span className="material-symbols-outlined text-2xl">warning</span>
                        </div>
                        <h3 className="text-lg font-bold text-center mb-2">确认删除?</h3>
                        <p className="text-gray-400 text-center text-sm mb-6 leading-relaxed">
                            您确定要删除 "<span className="text-white font-bold">{dishToDelete.name}</span>" 吗？<br/>此操作无法撤销。
                        </p>
                        <div className="flex gap-3">
                            <button 
                                onClick={() => setDishToDelete(null)}
                                className="flex-1 py-3 rounded-xl bg-white/5 text-white font-bold text-sm hover:bg-white/10 transition-colors"
                            >
                                取消
                            </button>
                            <button 
                                onClick={async () => {
                                    if (dishToDelete) {
                                        try {
                                            await dishApi.deleteDish(dishToDelete.id);
                                            // 删除成功后刷新菜品列表
                                            const dishes = await dishApi.getAllDishes();
                                            setAllDishes(dishes);
                                            setDishToDelete(null);
                                        } catch (error) {
                                            console.error('删除菜品失败:', error);
                                            alert('删除失败，请重试');
                                        }
                                    }
                                }}
                                className="flex-1 py-3 rounded-xl bg-status-red text-white font-bold text-sm shadow-lg shadow-red-500/20 active:scale-95 transition-transform"
                            >
                                确认删除
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DishManager;