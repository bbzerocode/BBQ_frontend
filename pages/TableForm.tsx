import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { tableApi } from '../api';

const TableForm: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const editData = location.state?.table;
    const isEditMode = !!editData;

    // Helper logic to parse "4人桌 (大厅)" -> pax: 4, region: '大厅'
    let initialPax = '';
    let initialRegion = '大厅';
    
    if (editData && editData.type) {
        const paxMatch = editData.type.match(/(\d+)人/);
        if (paxMatch) {
            initialPax = paxMatch[1];
        }
        if (editData.type.includes('包厢')) {
            initialRegion = '包厢';
        } else if (editData.type.includes('露台')) {
            initialRegion = '露台';
        }
    }

    const [name, setName] = useState(editData?.name || '');
    const [pax, setPax] = useState(initialPax);
    const [region, setRegion] = useState(initialRegion);
    const [isQrEnabled, setIsQrEnabled] = useState(editData?.isQrEnabled ?? true);

    return (
        <div className="min-h-screen bg-dark-bg text-white flex flex-col">
            <header className="sticky top-0 z-40 glass border-b border-white/5 p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                     <button onClick={() => navigate(-1)}><span className="material-symbols-outlined">arrow_back_ios_new</span></button>
                     <h1 className="text-lg font-bold">{isEditMode ? '修改桌位' : '新增桌位'}</h1>
                </div>
                <button 
                    className="text-sm font-bold text-primary" 
                    onClick={async () => {
                        try {
                            // 根据region确定桌子类型
                            let tableType = 'HALL';
                            switch (region) {
                                case '包厢':
                                    tableType = 'ROOM';
                                    break;
                                case '露台':
                                    tableType = 'TERRACE';
                                    break;
                                default:
                                    tableType = 'HALL';
                            }

                            // 验证pax输入
                            const paxValue = parseInt(pax);
                            if (isNaN(paxValue) || paxValue <= 0) {
                                alert('请输入有效的容纳人数');
                                return;
                            }

                            if (isEditMode && editData) {
                                // 更新桌子
                                await tableApi.updateTable(editData.id, {
                                    name,
                                    type: tableType,
                                    status: 'EMPTY',
                                    pax: paxValue,
                                    isQrEnabled
                                });
                            } else {
                                // 创建新桌子
                                await tableApi.createTable({
                                    name,
                                    type: tableType,
                                    status: 'EMPTY',
                                    pax: paxValue,
                                    isQrEnabled
                                });
                            }
                            navigate('/manage-tables');
                        } catch (error) {
                            console.error('保存桌位失败:', error);
                            alert('保存失败，请重试');
                        }
                    }}
                >
                    保存
                </button>
            </header>

            <div className="p-4 space-y-6">
                <div className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-xs text-gray-400 font-bold uppercase ml-1">桌位名称/号码</label>
                        <input 
                            type="text" 
                            placeholder="例如: 01 或 包厢888" 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-dark-card border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-primary/50" 
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs text-gray-400 font-bold uppercase ml-1">容纳人数</label>
                            <input 
                                type="number" 
                                min="0"
                                placeholder="4" 
                                value={pax}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    if (val === '' || parseFloat(val) >= 0) setPax(val);
                                }}
                                onKeyDown={(e) => (e.key === '-' || e.key === 'e') && e.preventDefault()}
                                className="w-full bg-dark-card border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-primary/50" 
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs text-gray-400 font-bold uppercase ml-1">区域类型</label>
                            <select 
                                value={region}
                                onChange={(e) => setRegion(e.target.value)}
                                className="w-full bg-dark-card border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-primary/50 appearance-none text-white"
                            >
                                <option value="大厅">大厅</option>
                                <option value="包厢">包厢</option>
                                <option value="露台">露台</option>
                            </select>
                        </div>
                    </div>

                    <div 
                        className="bg-dark-card rounded-xl p-4 border border-white/5 flex items-center justify-between active:bg-white/5 transition-colors cursor-pointer"
                        onClick={() => setIsQrEnabled(!isQrEnabled)}
                    >
                        <div>
                            <h4 className="font-bold text-sm">二维码点餐</h4>
                            <p className="text-xs text-gray-500 mt-1">自动生成该桌位的点餐二维码</p>
                        </div>
                        <div className={`w-12 h-6 rounded-full relative transition-colors duration-200 ${isQrEnabled ? 'bg-status-green' : 'bg-white/10'}`}>
                            <div className={`absolute top-1 bottom-1 w-4 bg-white rounded-full shadow transition-all duration-200 ${isQrEnabled ? 'right-1' : 'left-1'}`}></div>
                        </div>
                    </div>
                    
                    <button className="w-full py-4 rounded-xl border border-dashed border-white/10 text-gray-400 hover:text-white hover:border-white/30 transition-colors flex items-center justify-center gap-2">
                         <span className="material-symbols-outlined">qr_code_2</span>
                         <span className="text-sm font-bold">下载/打印二维码</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TableForm;