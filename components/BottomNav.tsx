import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Tab } from '../types';

const BottomNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const getActiveTab = (): Tab => {
    const path = location.pathname;
    
    // Bills Tab
    if (path.startsWith('/bills') || path.startsWith('/bill-detail')) return Tab.BILLS;
    
    // Finance Tab
    if (path === '/finance') return Tab.FINANCE;
    
    // Mine Tab (includes all management sub-routes)
    if (path.startsWith('/mine') || 
        path.startsWith('/manage') || 
        path.startsWith('/accounts') || 
        path.startsWith('/manual-entry') || 
        path.startsWith('/add-dish')) {
      return Tab.MINE;
    }

    // Tables Tab (default and ordering)
    return Tab.TABLES;
  };

  const activeTab = getActiveTab();

  const navItems = [
    { id: Tab.TABLES, label: '桌位', icon: 'grid_view', path: '/' },
    { id: Tab.BILLS, label: '订单', icon: 'receipt_long', path: '/bills' },
    { id: Tab.FINANCE, label: '财务', icon: 'account_balance_wallet', path: '/finance' },
    { id: Tab.MINE, label: '我的', icon: 'person', path: '/mine' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 glass border-t border-white/5 pb-safe">
      <div className="flex justify-around items-center h-[60px] pb-1">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center justify-center w-full h-full gap-1 transition-colors ${
                isActive ? 'text-primary' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <span className={`material-symbols-outlined text-2xl ${isActive ? 'icon-filled' : ''}`}>
                {item.icon}
              </span>
              <span className={`text-[10px] font-medium ${isActive ? 'font-bold' : ''}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;