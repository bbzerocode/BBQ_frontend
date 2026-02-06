import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { tableApi } from '../api';

interface Table {
    id: number;
    name: string;
    type: string;
    status: string;
    pax: number;
    isQrEnabled: boolean;
}

const TableManager: React.FC = () => {
    const navigate = useNavigate();
    const [openMenuIndex, setOpenMenuIndex] = useState<number | null>(null);
    const [tableToDelete, setTableToDelete] = useState<{id: number, name: string} | null>(null);
    const [tables, setTables] = useState<Table[]>([]);
    const [loading, setLoading] = useState(true);

    // 获取所有桌子
    useEffect(() => {
        const fetchTables = async () => {
            try {
                setLoading(true);
                const fetchedTables = await tableApi.getAllTables();
                setTables(fetchedTables);
            } catch (error) {
                console.error('获取桌子失败:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchTables();
    }, []);

    const toggleMenu = (e: React.MouseEvent, index: number) => {
        e.stopPropagation();
        setOpenMenuIndex(openMenuIndex === index ? null : index);
    };

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = () => setOpenMenuIndex(null);
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, []);

    return (
        <div className="min-h-screen bg-dark-bg text-white flex flex-col">
            <header className="sticky top-0 z-40 glass border-b border-white/5 p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                     <button onClick={() => navigate('/mine')}><span className="material-symbols-outlined">arrow_back_ios_new</span></button>
                     <h1 className="text-lg font-bold">桌位管理</h1>
                </div>
                <button 
                    onClick={() => navigate('/add-table')}
                    className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
                >
                    <span className="material-symbols-outlined text-xl">add</span>
                </button>
            </header>

            <div className="p-4 grid grid-cols-2 gap-4 pb-20">
                {loading ? (
                    <div className="col-span-2 flex items-center justify-center h-64">
                        <span className="material-symbols-outlined text-4xl text-gray-500 animate-spin">sync</span>
                    </div>
                ) : tables.length === 0 ? (
                    <div className="col-span-2 flex flex-col items-center justify-center h-64 text-gray-500">
                        <span className="material-symbols-outlined text-4xl mb-2">event_seat</span>
                        <p className="text-sm font-bold">暂无桌位</p>
                    </div>
                ) : (
                    tables.map((table, i) => {
                        // 转换桌子类型显示
                        const getTypeDisplay = () => {
                            let typeText = '';
                            switch (table.type) {
                                case 'HALL':
                                    typeText = '大厅';
                                    break;
                                case 'ROOM':
                                    typeText = '包厢';
                                    break;
                                case 'TERRACE':
                                    typeText = '露台';
                                    break;
                                default:
                                    typeText = '大厅';
                            }
                            return `${table.pax}人桌 (${typeText})`;
                        };

                        return (
                            <div 
                                key={table.id} 
                                className={`bg-dark-card rounded-2xl p-4 border border-white/5 flex flex-col justify-between h-32 relative group ${openMenuIndex === i ? 'z-50' : 'z-0'}`}
                            >
                                <div className="flex justify-between items-start relative z-30">
                                    <span className="text-2xl font-black">{table.name}</span>
                                    <button 
                                        onClick={(e) => toggleMenu(e, i)}
                                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${openMenuIndex === i ? 'bg-primary text-white' : 'bg-white/5 hover:bg-white/10 text-gray-400'}`}
                                    >
                                        <span className="material-symbols-outlined text-lg">more_horiz</span>
                                    </button>
                                    
                                    {/* Dropdown Menu */}
                                    {openMenuIndex === i && (
                                        <div className="absolute top-9 right-0 bg-dark-lighter border border-white/10 rounded-xl shadow-2xl z-50 flex flex-col overflow-hidden min-w-[120px] animate-in fade-in zoom-in-95 duration-200">
                                            <button 
                                                className="px-4 py-3 text-sm text-left hover:bg-white/5 text-white font-bold flex items-center gap-2" 
                                                onClick={(e) => { 
                                                    e.stopPropagation(); 
                                                    navigate('/add-table', { state: { table } }); 
                                                }}
                                            >
                                                <span className="material-symbols-outlined text-sm">edit</span>
                                                编辑
                                            </button>
                                            <div className="h-[1px] bg-white/5"></div>
                                            <button 
                                                className="px-4 py-3 text-sm text-left hover:bg-white/5 text-status-red font-bold flex items-center gap-2" 
                                                onClick={(e) => { 
                                                    e.stopPropagation(); 
                                                    setTableToDelete({id: table.id, name: table.name});
                                                    setOpenMenuIndex(null);
                                                }}
                                            >
                                                <span className="material-symbols-outlined text-sm">delete</span>
                                                删除
                                            </button>
                                        </div>
                                    )}
                                </div>
                                <div className="relative z-10">
                                    <p className="text-xs text-gray-500 font-medium">{getTypeDisplay()}</p>
                                    {table.isQrEnabled && <div className="flex items-center gap-1 mt-2 text-primary text-[10px] font-bold"><span className="material-symbols-outlined text-sm">qr_code</span> 已绑定码</div>}
                                </div>
                                <span className="absolute -bottom-4 -right-4 text-8xl font-black text-white/5 select-none pointer-events-none z-0">{table.name}</span>
                            </div>
                        );
                    })
                )}
                 <button 
                    onClick={() => navigate('/add-table')}
                    className="bg-dark-card rounded-2xl p-4 border-2 border-dashed border-white/10 flex flex-col items-center justify-center h-32 text-gray-500 hover:text-primary hover:border-primary/50 transition-all active:scale-95"
                 >
                    <span className="material-symbols-outlined text-3xl mb-1">add</span>
                    <span className="text-xs font-bold">新增桌位</span>
                 </button>
            </div>

            {/* Delete Confirmation Modal */}
            {tableToDelete && (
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
                            您确定要删除桌位 "<span className="text-white font-bold">{tableToDelete.name}</span>" 吗？<br/>此操作无法撤销。
                        </p>
                        <div className="flex gap-3">
                            <button 
                                onClick={() => setTableToDelete(null)}
                                className="flex-1 py-3 rounded-xl bg-white/5 text-white font-bold text-sm hover:bg-white/10 transition-colors"
                            >
                                取消
                            </button>
                            <button 
                                onClick={async () => {
                                    if (tableToDelete) {
                                        try {
                                            await tableApi.deleteTable(tableToDelete.id);
                                            // 删除成功后刷新桌子列表
                                            const fetchedTables = await tableApi.getAllTables();
                                            setTables(fetchedTables);
                                            setTableToDelete(null);
                                        } catch (error) {
                                            console.error('删除桌子失败:', error);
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

export default TableManager;