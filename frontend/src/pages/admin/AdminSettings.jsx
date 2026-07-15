import React, { useState, useEffect } from 'react';
import { configAPI } from '../../services/api';
import { Settings, CreditCard, Building, User, Save, Loader2, Image as ImageIcon, Tag, Plus, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState('general');
  const [configs, setConfigs] = useState({
    BANK_NAME: '',
    BANK_ACCOUNT: '',
    BANK_OWNER: '',
    BANNERS: '[]',
    ANIMAL_CATEGORIES: '["Chó", "Mèo", "Khác"]'
  });
  
  // Parsed states for arrays
  const [categories, setCategories] = useState([]);
  const [banners, setBanners] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [newBanner, setNewBanner] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchConfigs();
  }, []);

  const fetchConfigs = async () => {
    try {
      setLoading(true);
      const res = await configAPI.getAll();
      const configData = res.data.data;
      
      const newConfigs = { ...configs };
      configData.forEach(item => {
        if (newConfigs[item.configKey] !== undefined) {
          newConfigs[item.configKey] = item.configValue;
        }
      });
      setConfigs(newConfigs);
      
      try {
        setCategories(JSON.parse(newConfigs.ANIMAL_CATEGORIES || '["Chó", "Mèo", "Khác"]'));
      } catch (e) {
        setCategories(["Chó", "Mèo", "Khác"]);
      }
      
      try {
        setBanners(JSON.parse(newConfigs.BANNERS || '[]'));
      } catch (e) {
        setBanners([]);
      }
      
    } catch (error) {
      toast.error('Lỗi khi tải cấu hình hệ thống!');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      // Sync arrays to string configs before saving
      const configsToSave = {
        ...configs,
        ANIMAL_CATEGORIES: JSON.stringify(categories),
        BANNERS: JSON.stringify(banners)
      };

      const promises = Object.keys(configsToSave).map(key => {
        return configAPI.update(key, { configValue: configsToSave[key] });
      });
      
      await Promise.all(promises);
      toast.success('Cập nhật cấu hình thành công!');
    } catch (error) {
      toast.error('Có lỗi xảy ra khi lưu cấu hình!');
    } finally {
      setSaving(false);
    }
  };

  // Category handlers
  const handleAddCategory = () => {
    if (!newCategory.trim()) return;
    if (categories.includes(newCategory.trim())) {
      toast.error('Danh mục này đã tồn tại!');
      return;
    }
    setCategories([...categories, newCategory.trim()]);
    setNewCategory('');
  };

  const handleRemoveCategory = (cat) => {
    setCategories(categories.filter(c => c !== cat));
  };

  // Banner handlers
  const handleAddBanner = () => {
    if (!newBanner.trim()) return;
    setBanners([...banners, newBanner.trim()]);
    setNewBanner('');
  };

  const handleRemoveBanner = (index) => {
    const newB = [...banners];
    newB.splice(index, 1);
    setBanners(newB);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="animate-spin text-blue-500" size={40} />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-3">
          <Settings className="text-blue-500" size={32} /> Cài đặt hệ thống
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2">Cấu hình thông tin hoạt động chung của toàn hệ thống.</p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 mb-6 bg-white dark:bg-zinc-900 p-2 rounded-xl shadow-sm max-w-3xl overflow-x-auto">
        <button 
          onClick={() => setActiveTab('general')}
          className={`flex-1 py-2 px-4 rounded-lg font-bold text-sm transition-all flex items-center justify-center gap-2 ${activeTab === 'general' ? 'bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-zinc-800'}`}
        >
          <CreditCard size={18} /> Chung
        </button>
        <button 
          onClick={() => setActiveTab('banners')}
          className={`flex-1 py-2 px-4 rounded-lg font-bold text-sm transition-all flex items-center justify-center gap-2 ${activeTab === 'banners' ? 'bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-zinc-800'}`}
        >
          <ImageIcon size={18} /> Banners
        </button>
        <button 
          onClick={() => setActiveTab('categories')}
          className={`flex-1 py-2 px-4 rounded-lg font-bold text-sm transition-all flex items-center justify-center gap-2 ${activeTab === 'categories' ? 'bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-zinc-800'}`}
        >
          <Tag size={18} /> Danh mục
        </button>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-100 dark:border-zinc-800 shadow-sm overflow-hidden p-6 max-w-3xl">
        
        {/* GENERAL TAB */}
        {activeTab === 'general' && (
          <form onSubmit={handleSave} className="space-y-6">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6 border-b border-slate-100 dark:border-zinc-800 pb-4">
              Thông tin thanh toán / Quyên góp
            </h2>
            
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <Building size={16} className="text-blue-500" /> Ngân hàng
              </label>
              <input 
                type="text" 
                value={configs.BANK_NAME}
                onChange={(e) => setConfigs({...configs, BANK_NAME: e.target.value})}
                placeholder="Ví dụ: Vietcombank"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-blue-500 dark:text-white transition-colors"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <CreditCard size={16} className="text-blue-500" /> Số tài khoản
              </label>
              <input 
                type="text" 
                value={configs.BANK_ACCOUNT}
                onChange={(e) => setConfigs({...configs, BANK_ACCOUNT: e.target.value})}
                placeholder="Ví dụ: 0123456789"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-blue-500 dark:text-white transition-colors"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <User size={16} className="text-blue-500" /> Chủ tài khoản
              </label>
              <input 
                type="text" 
                value={configs.BANK_OWNER}
                onChange={(e) => setConfigs({...configs, BANK_OWNER: e.target.value})}
                placeholder="Ví dụ: PAWFUND RESCUE"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-blue-500 dark:text-white transition-colors"
                required
              />
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-zinc-800">
              <button 
                type="submit" 
                disabled={saving}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-blue-500/30 transform hover:-translate-y-1 transition-all"
              >
                {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                {saving ? 'Đang lưu...' : 'Lưu cài đặt'}
              </button>
            </div>
          </form>
        )}

        {/* BANNERS TAB */}
        {activeTab === 'banners' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6 border-b border-slate-100 dark:border-zinc-800 pb-4">
              Quản lý Banners Trang Chủ
            </h2>

            <div className="flex gap-2">
              <input 
                type="text" 
                value={newBanner}
                onChange={(e) => setNewBanner(e.target.value)}
                placeholder="Nhập URL ảnh banner..."
                className="flex-1 px-4 py-3 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-blue-500 dark:text-white transition-colors"
                onKeyDown={(e) => e.key === 'Enter' && handleAddBanner()}
              />
              <button 
                onClick={handleAddBanner}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-3 rounded-xl font-bold flex items-center justify-center transition-colors"
              >
                <Plus size={20} />
              </button>
            </div>

            <div className="space-y-4">
              {banners.length === 0 ? (
                <p className="text-slate-500 italic">Chưa có banner nào.</p>
              ) : (
                banners.map((url, idx) => (
                  <div key={idx} className="flex items-center gap-4 bg-slate-50 dark:bg-zinc-950 p-3 rounded-xl border border-slate-200 dark:border-zinc-800">
                    <img src={url} alt={`Banner ${idx}`} className="w-24 h-12 object-cover rounded-lg" onError={(e) => e.target.src='https://placehold.co/600x400?text=Lỗi+Ảnh'} />
                    <p className="flex-1 text-sm text-slate-700 dark:text-slate-300 truncate" title={url}>{url}</p>
                    <button 
                      onClick={() => handleRemoveBanner(idx)}
                      className="p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-500/20 rounded-lg transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-zinc-800">
              <button 
                onClick={() => handleSave()}
                disabled={saving}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-blue-500/30 transform hover:-translate-y-1 transition-all"
              >
                {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
              </button>
            </div>
          </div>
        )}

        {/* CATEGORIES TAB */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6 border-b border-slate-100 dark:border-zinc-800 pb-4">
              Danh mục Động vật
            </h2>

            <div className="flex gap-2">
              <input 
                type="text" 
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="Tên danh mục mới (vd: Thỏ, Chim...)"
                className="flex-1 px-4 py-3 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-blue-500 dark:text-white transition-colors"
                onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
              />
              <button 
                onClick={handleAddCategory}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-3 rounded-xl font-bold flex items-center justify-center transition-colors"
              >
                <Plus size={20} />
              </button>
            </div>

            <div className="flex flex-wrap gap-3">
              {categories.map((cat, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 px-4 py-2 rounded-full font-semibold border border-blue-200 dark:border-blue-500/20">
                  {cat}
                  <button 
                    onClick={() => handleRemoveCategory(cat)}
                    className="text-blue-400 hover:text-red-500 transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
              {categories.length === 0 && (
                <p className="text-slate-500 italic w-full">Chưa có danh mục nào.</p>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-zinc-800">
              <button 
                onClick={() => handleSave()}
                disabled={saving}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-blue-500/30 transform hover:-translate-y-1 transition-all"
              >
                {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
