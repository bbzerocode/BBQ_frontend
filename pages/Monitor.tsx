import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { tableApi } from '../api';

interface TableData {
  id: number;
  name: string;
  type: 'HALL' | 'ROOM' | 'TERRACE';
  status: 'EMPTY' | 'OCCUPIED' | 'CLEANING';
  pax: number;
  isQrEnabled: boolean;
  time?: string;
  amount?: number;
}

const Monitor: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('全部');
  const [tables, setTables] = useState<TableData[]>([]);
  const [loading, setLoading] = useState(true);

  // 获取所有桌子
  useEffect(() => {
    const fetchTables = async () => {
      try {
        setLoading(true);
        const fetchedTables = await tableApi.getAllTables();
        console.log('获取到的桌子数据:', fetchedTables);
        setTables(fetchedTables);
      } catch (error) {
        console.error('获取桌子失败:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTables();
  }, []);

  const filteredTables = tables.filter(t => {
    if (activeTab === '全部') return true;
    if (activeTab === '大厅') return t.type === 'HALL';
    if (activeTab === '包厢') return t.type === 'ROOM';
    if (activeTab === '露台') return t.type === 'TERRACE';
    return true;
  });

  const hallTables = filteredTables.filter(t => t.type === 'HALL');
  const roomTables = filteredTables.filter(t => t.type === 'ROOM');
  const terraceTables = filteredTables.filter(t => t.type === 'TERRACE');

  // 计算状态统计
  const emptyCount = tables.filter(t => t.status === 'EMPTY').length;
  const occupiedCount = tables.filter(t => t.status === 'OCCUPIED').length;

  return (
    <div className="min-h-screen pb-24 bg-dark-bg text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 glass border-b border-white/5 px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-xl">grid_view</span>
          <h1 className="text-lg font-bold">桌位监控中心</h1>
        </div>
        <div className="flex gap-2">
          <button className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 active:scale-95 transition-all">
            <span className="material-symbols-outlined text-xl">search</span>
          </button>
          <button className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 active:scale-95 transition-all">
            <span className="material-symbols-outlined text-xl">filter_list</span>
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="px-4 py-4">
        <div className="bg-dark-lighter p-1 rounded-xl flex">
          {['全部', '大厅', '包厢', '露台'].map((tab) => (
            <button 
              key={tab} 
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-1.5 text-sm font-medium rounded-lg transition-all ${activeTab === tab ? 'bg-primary text-white shadow' : 'text-gray-400 hover:text-gray-200'}`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Status Indicators */}
      <div className="flex gap-3 px-4 overflow-x-auto no-scrollbar mb-4">
        {
          [
            { label: `空闲 (${emptyCount})`, color: 'bg-status-green', text: 'text-status-green' },
            { label: `用餐中 (${occupiedCount})`, color: 'bg-status-red', text: 'text-status-red' },
          ].map((item) => (
            <div key={item.label} className={`flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/5 ${item.text.replace('text-', 'bg-')}/10`}>
              <div className={`w-2 h-2 rounded-full ${item.color}`}></div>
              <span className={`text-xs font-bold ${item.text}`}>{item.label}</span>
            </div>
          ))
        }
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <span className="material-symbols-outlined text-4xl text-gray-500 animate-spin">sync</span>
        </div>
      ) : (
        <>
          {/* Hall Section */}
          {hallTables.length > 0 && (
            <>
              <div className="px-4 mb-2 flex justify-between items-end">
                <h3 className="text-xl font-bold">大厅</h3>
                <span className="text-xs text-gray-400 font-medium">区域概况</span>
              </div>
              <div className="grid grid-cols-2 gap-4 px-4 mb-8">
                {hallTables.map(table => (
                  <div 
                    key={table.id}
                    onClick={() => {
                      if (!table.id || table.id === 0) {
                        alert('桌位数据异常，请刷新页面');
                        return;
                      }
                      navigate('/ordering', { state: { table } });
                    }} 
                    className={`relative bg-dark-card rounded-2xl p-4 border-2 active:scale-95 transition-transform cursor-pointer ${
                      table.status === 'OCCUPIED' ? 'border-status-red shadow-[0_4px_20px_-4px_rgba(239,68,68,0.2)]' : 
                      table.status === 'EMPTY' ? 'border-status-green/30 group' :
                      'border-status-yellow/30'
                    }`}
                  >
                    {table.status === 'OCCUPIED' && (
                      <>
                        <div className="flex justify-between items-start mb-4">
                          <span className="text-2xl font-black">{table.name}</span>
                          <span className="bg-status-red text-[10px] px-2 py-0.5 rounded-full font-bold">用餐中</span>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-gray-400">
                            <span className="material-symbols-outlined text-sm">people</span>
                            <span className="text-xs">{table.pax}人桌</span>
                          </div>
                          {table.isQrEnabled && (
                            <div className="flex items-center gap-1 text-gray-400">
                              <span className="material-symbols-outlined text-sm">qr_code</span>
                              <span className="text-xs">支持扫码点餐</span>
                            </div>
                          )}
                        </div>
                      </>
                    )}
                    {table.status === 'EMPTY' && (
                      <div className="flex flex-col h-full justify-between min-h-[100px]">
                        <div className="flex justify-between items-start">
                          <span className="text-2xl font-black opacity-50">{table.name}</span>
                          <span className="bg-status-green/20 text-status-green text-[10px] px-2 py-0.5 rounded-full font-bold">空闲</span>
                        </div>
                        <div className="flex flex-col items-center justify-center py-2 text-status-green/50 group-hover:text-status-green">
                          <span className="material-symbols-outlined text-3xl">add_circle</span>
                          <span className="text-[10px] font-bold mt-1">开桌</span>
                        </div>
                      </div>
                    )}
                    {table.status === 'CLEANING' && (
                      <div className="flex flex-col h-full justify-between min-h-[100px]">
                        <div className="flex justify-between items-start">
                          <span className="text-2xl font-black opacity-50">{table.name}</span>
                          <span className="bg-status-yellow/20 text-status-yellow text-[10px] px-2 py-0.5 rounded-full font-bold">清洁中</span>
                        </div>
                        <div className="flex flex-col items-center justify-center py-2 text-status-yellow/50">
                          <span className="material-symbols-outlined text-3xl">cleaning_services</span>
                          <span className="text-[10px] font-bold mt-1">清洁中</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Room Section */}
          {roomTables.length > 0 && (
            <>
              <div className="px-4 mb-2 flex justify-between items-end">
                <h3 className="text-xl font-bold">包厢</h3>
                <span className="text-xs text-gray-400 font-medium">贵宾区域</span>
              </div>

              <div className="grid grid-cols-1 gap-4 px-4 mb-8">
                 {roomTables.map(table => (
                   <div 
                     key={table.id} 
                     onClick={() => {
                       if (!table.id || table.id === 0) {
                         alert('桌位数据异常，请刷新页面');
                         return;
                       }
                       navigate('/ordering', { state: { table } });
                     }} 
                     className={`h-32 rounded-2xl bg-cover bg-center relative overflow-hidden border-2 active:scale-95 transition-transform cursor-pointer ${
                       table.status === 'OCCUPIED' ? 'border-status-red' : 
                       table.status === 'EMPTY' ? 'border-status-green/30' :
                       'border-status-yellow/30'
                     }`}
                     style={{backgroundImage: `url(https://picsum.photos/400/200?random=${table.id})`}}
                   >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent"></div>
                      <div className="absolute top-3 right-3">
                           {table.status === 'OCCUPIED' && (
                             <span className="bg-status-red text-[10px] px-3 py-1 rounded-full font-bold shadow-lg">用餐中</span>
                           )}
                           {table.status === 'EMPTY' && (
                             <span className="bg-status-green/20 text-status-green text-[10px] px-3 py-1 rounded-full font-bold shadow-lg">空闲</span>
                           )}
                           {table.status === 'CLEANING' && (
                             <span className="bg-status-yellow/20 text-status-yellow text-[10px] px-3 py-1 rounded-full font-bold shadow-lg">清洁中</span>
                           )}
                      </div>
                      <div className="absolute bottom-3 left-4 right-4 flex justify-between items-end">
                          <div>
                              <h4 className="text-lg font-bold">{table.name}</h4>
                              <p className="text-xs text-white/60">{table.pax}人包厢</p>
                          </div>
                          <div className="text-right">
                              {table.isQrEnabled && (
                                <p className="text-[10px] text-white/60">支持扫码点餐</p>
                              )}
                          </div>
                      </div>
                   </div>
                 ))}
              </div>
            </>
          )}

          {/* Terrace Section */}
          {terraceTables.length > 0 && (
            <>
              <div className="px-4 mb-2 flex justify-between items-end">
                <h3 className="text-xl font-bold">露台</h3>
                <span className="text-xs text-gray-400 font-medium">户外区域</span>
              </div>
              <div className="grid grid-cols-2 gap-4 px-4 mb-8">
                {terraceTables.map(table => (
                  <div 
                    key={table.id}
                    onClick={() => {
                      if (!table.id || table.id === 0) {
                        alert('桌位数据异常，请刷新页面');
                        return;
                      }
                      navigate('/ordering', { state: { table } });
                    }} 
                    className={`relative bg-dark-card rounded-2xl p-4 border-2 active:scale-95 transition-transform cursor-pointer ${
                      table.status === 'OCCUPIED' ? 'border-status-red shadow-[0_4px_20px_-4px_rgba(239,68,68,0.2)]' : 
                      table.status === 'EMPTY' ? 'border-status-green/30 group' :
                      'border-status-yellow/30'
                    }`}
                  >
                    {table.status === 'OCCUPIED' && (
                      <>
                        <div className="flex justify-between items-start mb-4">
                          <span className="text-2xl font-black">{table.name}</span>
                          <span className="bg-status-red text-[10px] px-2 py-0.5 rounded-full font-bold">用餐中</span>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-gray-400">
                            <span className="material-symbols-outlined text-sm">people</span>
                            <span className="text-xs">{table.pax}人桌</span>
                          </div>
                          {table.isQrEnabled && (
                            <div className="flex items-center gap-1 text-gray-400">
                              <span className="material-symbols-outlined text-sm">qr_code</span>
                              <span className="text-xs">支持扫码点餐</span>
                            </div>
                          )}
                        </div>
                      </>
                    )}
                    {table.status === 'EMPTY' && (
                      <div className="flex flex-col h-full justify-between min-h-[100px]">
                        <div className="flex justify-between items-start">
                          <span className="text-2xl font-black opacity-50">{table.name}</span>
                          <span className="bg-status-green/20 text-status-green text-[10px] px-2 py-0.5 rounded-full font-bold">空闲</span>
                        </div>
                        <div className="flex flex-col items-center justify-center py-2 text-status-green/50 group-hover:text-status-green">
                          <span className="material-symbols-outlined text-3xl">add_circle</span>
                          <span className="text-[10px] font-bold mt-1">开桌</span>
                        </div>
                      </div>
                    )}
                    {table.status === 'CLEANING' && (
                      <div className="flex flex-col h-full justify-between min-h-[100px]">
                        <div className="flex justify-between items-start">
                          <span className="text-2xl font-black opacity-50">{table.name}</span>
                          <span className="bg-status-yellow/20 text-status-yellow text-[10px] px-2 py-0.5 rounded-full font-bold">清洁中</span>
                        </div>
                        <div className="flex flex-col items-center justify-center py-2 text-status-yellow/50">
                          <span className="material-symbols-outlined text-3xl">cleaning_services</span>
                          <span className="text-[10px] font-bold mt-1">清洁中</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* No Tables Message */}
          {tables.length === 0 && (
            <div className="flex flex-col items-center justify-center h-64 text-gray-500">
              <span className="material-symbols-outlined text-4xl mb-2">event_seat</span>
              <p className="text-sm font-bold">暂无桌位</p>
            </div>
          )}
        </>
      )}

      {/* Floating Action Button */}
      <div className="fixed bottom-24 right-6 z-40">
          <button 
            onClick={() => navigate('/ordering')} 
            className="h-14 px-6 bg-primary hover:bg-primary-hover text-white rounded-full flex items-center justify-center gap-2 shadow-lg shadow-primary/30 transition-transform active:scale-95"
          >
              <span className="material-symbols-outlined font-bold">add</span>
              <span className="text-base font-bold">快速开桌</span>
          </button>
      </div>

    </div>
  );
};

export default Monitor;