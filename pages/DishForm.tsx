import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { dishApi } from '../api';

const DishForm: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const editData = location.state?.dish;
    const isEditMode = !!editData;

    const [image, setImage] = useState<string | null>(editData?.img || null);
    const [name, setName] = useState(editData?.name || '');
    const [price, setPrice] = useState(editData?.price || '');
    const [unit, setUnit] = useState(editData?.unit || '');
    const [selectedCategory, setSelectedCategory] = useState<string>(editData?.category || '主食');
    const [inStock, setInStock] = useState(editData ? editData.stock !== '售罄' : true);
    
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const categories = ['荤菜', '素菜', '爆炒', '主食', '酒水', '其他'];

    return (
        <div className="min-h-screen bg-dark-bg text-white flex flex-col">
            <header className="sticky top-0 z-40 glass border-b border-white/5 p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                     <button onClick={() => navigate(-1)}><span className="material-symbols-outlined">arrow_back_ios_new</span></button>
                     <h1 className="text-lg font-bold">{isEditMode ? '修改菜品' : '添加新菜品'}</h1>
                </div>
                <button 
                    className="text-sm font-bold text-primary" 
                    onClick={async () => {
                        try {
                            if (isEditMode && editData) {
                                // 更新菜品
                                await dishApi.updateDish(editData.id, {
                                    name,
                                    price: parseFloat(price),
                                    category: selectedCategory,
                                    stock: inStock ? 100 : 0,
                                    status: inStock ? 'AVAILABLE' : 'OUT_OF_STOCK',
                                    image
                                });
                            } else {
                                // 创建新菜品
                                await dishApi.createDish({
                                    name,
                                    price: parseFloat(price),
                                    category: selectedCategory,
                                    stock: inStock ? 100 : 0,
                                    status: inStock ? 'AVAILABLE' : 'OUT_OF_STOCK',
                                    image
                                });
                            }
                            navigate('/manage-dishes');
                        } catch (error) {
                            console.error('保存菜品失败:', error);
                            alert('保存失败，请重试');
                        }
                    }}
                >
                    保存
                </button>
            </header>

            <div className="p-4 space-y-6">
                {/* Image Upload */}
                <div 
                    onClick={handleImageClick}
                    className={`w-full h-48 rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer transition-all overflow-hidden relative ${image ? 'border-0' : 'bg-dark-lighter border-2 border-dashed border-white/10 hover:border-primary/50 hover:text-primary text-gray-500'}`}
                >
                    {image ? (
                        <>
                            <img src={image} alt="Uploaded dish" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                <span className="text-white font-bold text-sm">点击更换图片</span>
                            </div>
                        </>
                    ) : (
                        <>
                            <span className="material-symbols-outlined text-4xl">add_a_photo</span>
                            <span className="text-xs font-bold">上传菜品图片</span>
                        </>
                    )}
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="image/*"
                        onChange={handleFileChange}
                    />
                </div>

                <div className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-xs text-gray-400 font-bold uppercase ml-1">菜品名称</label>
                        <input 
                            type="text" 
                            placeholder="例如: 秘制烤羊腿" 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-dark-card border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-primary/50 transition-colors" 
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs text-gray-400 font-bold uppercase ml-1">价格 (¥)</label>
                            <input 
                                type="number" 
                                min="0"
                                placeholder="0.00" 
                                value={price}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    if (val === '' || parseFloat(val) >= 0) setPrice(val);
                                }}
                                onKeyDown={(e) => (e.key === '-' || e.key === 'e') && e.preventDefault()}
                                className="w-full bg-dark-card border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-primary/50 transition-colors" 
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs text-gray-400 font-bold uppercase ml-1">单位</label>
                            <input 
                                type="text" 
                                placeholder="份/串/个" 
                                value={unit}
                                onChange={(e) => setUnit(e.target.value)}
                                className="w-full bg-dark-card border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-primary/50 transition-colors" 
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs text-gray-400 font-bold uppercase ml-1">所属分类</label>
                        <div className="grid grid-cols-3 gap-2">
                            {categories.map(cat => (
                                <button 
                                    key={cat} 
                                    onClick={() => setSelectedCategory(cat)}
                                    className={`py-2.5 rounded-lg text-sm font-medium border transition-all ${
                                        selectedCategory === cat 
                                        ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' 
                                        : 'bg-dark-card text-gray-400 border-white/5 hover:border-primary/30 hover:bg-white/5'
                                    }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div 
                        className="bg-dark-card rounded-xl p-4 border border-white/5 flex items-center justify-between active:bg-white/5 transition-colors cursor-pointer"
                        onClick={() => setInStock(!inStock)}
                    >
                        <div>
                            <h4 className="font-bold text-sm">库存状态</h4>
                            <p className="text-xs text-gray-500 mt-1">关闭后菜品将显示为"售罄"</p>
                        </div>
                        <div className={`w-12 h-6 rounded-full relative transition-colors duration-200 ${inStock ? 'bg-status-green' : 'bg-white/10'}`}>
                            <div className={`absolute top-1 bottom-1 w-4 bg-white rounded-full shadow transition-all duration-200 ${inStock ? 'right-1' : 'left-1'}`}></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DishForm;