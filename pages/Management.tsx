import React from 'react';
import { useNavigate } from 'react-router-dom';

const Management: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen pb-24 bg-dark-bg text-white flex flex-col">
            <div className="p-4 border-b border-white/5">
                <h2 className="font-bold text-lg">我的管理中心</h2>
            </div>
            
            <div className="flex-1 overflow-y-auto px-4 py-8">
                <div className="flex flex-col items-center mb-8">
                    <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                        <span className="material-symbols-outlined text-4xl text-primary">restaurant</span>
                    </div>
                    <h1 className="text-2xl font-black">烧烤店</h1>
                    <p className="text-sm text-gray-500 mt-1">管理中心</p>
                </div>

                <h3 className="font-bold mb-4">餐厅管理</h3>
                <div className="grid grid-cols-2 gap-3 mb-6">
                    {
                        [
                            {n:'桌位管理', i:'table_restaurant', path: '/manage-tables'}, 
                            {n:'菜品管理', i:'restaurant_menu', path: '/manage-dishes'},
                            {n:'应收应付', i:'account_balance', path: '/accounts'}, 
                            {n:'初始金额设置', i:'account_balance_wallet', path: '/init-accounts'},
                            {n:'收支录入', i:'edit_note', path: '/manual-entry'},
                            {n:'流水记录', i:'receipt_long', path: '/transactions'}
                        ].map((item) => (
                            <div 
                                key={item.n} 
                                onClick={() => navigate(item.path)}
                                className="bg-dark-card p-5 rounded-xl border border-transparent active:border-primary/30 active:bg-white/5 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer"
                            >
                                 <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                     <span className="material-symbols-outlined text-2xl">{item.i}</span>
                                 </div>
                                 <span className="text-sm font-medium">{item.n}</span>
                            </div>
                        ))
                    }
                </div>

                <div 
                    className="bg-dark-card rounded-xl p-4 flex items-center justify-between active:bg-white/5 transition-colors cursor-pointer"
                    onClick={() => navigate('/dish-stats')}
                >
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                            <span className="material-symbols-outlined">bar_chart</span>
                        </div>
                        <p className="font-medium">菜品销量统计</p>
                    </div>
                    <div className="flex items-center gap-2 text-gray-400">
                        <span className="text-xs">查看趋势</span>
                        <span className="material-symbols-outlined">chevron_right</span>
                    </div>
                </div>

                <div 
                    className="bg-dark-card rounded-xl p-4 flex items-center justify-between active:bg-white/5 transition-colors cursor-pointer"
                    onClick={() => navigate('/daily-revenue')}
                >
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                            <span className="material-symbols-outlined">payments</span>
                        </div>
                        <p className="font-medium">每日营收统计</p>
                    </div>
                    <div className="flex items-center gap-2 text-gray-400">
                        <span className="text-xs">查看营收</span>
                        <span className="material-symbols-outlined">chevron_right</span>
                    </div>
                </div>

                 <div className="mt-12 text-center">
                    <p className="text-[10px] text-gray-500 tracking-wider">烧烤店POS系统 v2.4.0</p>
                </div>
            </div>
        </div>
    );
};

export default Management;