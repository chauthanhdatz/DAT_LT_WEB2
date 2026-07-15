import React, { useState, useEffect } from 'react';
import { X, Upload, Loader2, PawPrint } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AnimalModal({ isOpen, onClose, onSave, animal, categories }) {
  const [formData, setFormData] = useState({
    name: '',
    species: categories[0] || 'Chó',
    breed: '',
    ageMonths: '',
    gender: 'MALE',
    weight: '',
    color: '',
    healthStatus: '',
    rescueStatus: 'HEALTHY',
    status: 'AVAILABLE',
    description: '',
    vaccinated: false,
    neutered: false,
    adopted: false
  });
  
  const [images, setImages] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (animal) {
      setFormData({
        name: animal.name || '',
        species: animal.species || (categories[0] || 'Chó'),
        breed: animal.breed || '',
        ageMonths: animal.ageMonths || '',
        gender: animal.gender || 'MALE',
        weight: animal.weight || '',
        color: animal.color || '',
        healthStatus: animal.healthStatus || '',
        rescueStatus: animal.rescueStatus || 'HEALTHY',
        status: animal.status || 'AVAILABLE',
        description: animal.description || '',
        vaccinated: animal.vaccinated || false,
        neutered: animal.neutered || false,
        adopted: animal.adopted || false
      });
      setImages([]);
    } else {
      setFormData({
        name: '',
        species: categories[0] || 'Chó',
        breed: '',
        ageMonths: '',
        gender: 'MALE',
        weight: '',
        color: '',
        healthStatus: '',
        rescueStatus: 'HEALTHY',
        status: 'AVAILABLE',
        description: '',
        vaccinated: false,
        neutered: false,
        adopted: false
      });
      setImages([]);
    }
  }, [animal, isOpen, categories]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const dataToSave = { ...formData };
      if (dataToSave.ageMonths === '') dataToSave.ageMonths = null;
      else dataToSave.ageMonths = parseInt(dataToSave.ageMonths);
      
      if (dataToSave.weight === '') dataToSave.weight = null;
      else dataToSave.weight = parseFloat(dataToSave.weight);

      await onSave(dataToSave, images);
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const handleImageChange = (e) => {
    if (e.target.files) {
      setImages(Array.from(e.target.files));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-white dark:bg-zinc-900 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-zinc-800">
          <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-2">
            <PawPrint className="text-green-500" />
            {animal ? 'Chỉnh sửa động vật' : 'Thêm động vật mới'}
          </h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          <form id="animal-form" onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Tên */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Tên động vật *</label>
                <input 
                  type="text" required
                  value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-green-500 dark:text-white transition-colors"
                  placeholder="Ví dụ: Milu"
                />
              </div>

              {/* Loài */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Loài (Danh mục) *</label>
                <select 
                  required
                  value={formData.species} onChange={e => setFormData({...formData, species: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-green-500 dark:text-white transition-colors"
                >
                  {categories.map((cat, idx) => (
                    <option key={idx} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Giống */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Giống</label>
                <input 
                  type="text" 
                  value={formData.breed} onChange={e => setFormData({...formData, breed: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-green-500 dark:text-white transition-colors"
                  placeholder="Ví dụ: Poodle"
                />
              </div>

              {/* Tuổi */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Tuổi (tháng)</label>
                <input 
                  type="number" 
                  value={formData.ageMonths} onChange={e => setFormData({...formData, ageMonths: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-green-500 dark:text-white transition-colors"
                  placeholder="Ví dụ: 12"
                />
              </div>

              {/* Giới tính */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Giới tính</label>
                <select 
                  value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-green-500 dark:text-white transition-colors"
                >
                  <option value="MALE">Đực</option>
                  <option value="FEMALE">Cái</option>
                </select>
              </div>

              {/* Cân nặng */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Cân nặng (kg)</label>
                <input 
                  type="number" step="0.1"
                  value={formData.weight} onChange={e => setFormData({...formData, weight: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-green-500 dark:text-white transition-colors"
                  placeholder="Ví dụ: 5.5"
                />
              </div>
              
              {/* Màu lông */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Màu lông</label>
                <input 
                  type="text" 
                  value={formData.color} onChange={e => setFormData({...formData, color: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-green-500 dark:text-white transition-colors"
                  placeholder="Ví dụ: Vàng"
                />
              </div>
              
              {/* Trạng thái cứu hộ */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Tình trạng cứu hộ</label>
                <select 
                  value={formData.rescueStatus} onChange={e => setFormData({...formData, rescueStatus: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-green-500 dark:text-white transition-colors"
                >
                  <option value="HEALTHY">Khỏe mạnh</option>
                  <option value="IN_TREATMENT">Đang điều trị</option>
                  <option value="RESCUED">Mới cứu hộ</option>
                </select>
              </div>
              
              {/* Trạng thái tổng thể */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Trạng thái (Hệ thống)</label>
                <select 
                  value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-green-500 dark:text-white transition-colors"
                >
                  <option value="AVAILABLE">Có thể nhận nuôi</option>
                  <option value="PENDING">Đang xem xét</option>
                  <option value="ADOPTED">Đã nhận nuôi</option>
                  <option value="IN_TREATMENT">Đang điều trị</option>
                  <option value="RESCUING">Đang cứu hộ</option>
                </select>
              </div>

              {/* Tình trạng sức khỏe */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Tình trạng sức khỏe</label>
                <input 
                  type="text" 
                  value={formData.healthStatus} onChange={e => setFormData({...formData, healthStatus: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-green-500 dark:text-white transition-colors"
                  placeholder="Ghi chú về sức khỏe..."
                />
              </div>

            </div>

            {/* Checkboxes */}
            <div className="flex gap-6">
              <label className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={formData.vaccinated} onChange={e => setFormData({...formData, vaccinated: e.target.checked})}
                  className="w-4 h-4 text-green-500 rounded border-slate-300 focus:ring-green-500"
                /> Đã tiêm vaccine
              </label>
              <label className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={formData.neutered} onChange={e => setFormData({...formData, neutered: e.target.checked})}
                  className="w-4 h-4 text-green-500 rounded border-slate-300 focus:ring-green-500"
                /> Đã triệt sản
              </label>
            </div>

            {/* Mô tả */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Mô tả chi tiết</label>
              <textarea 
                rows="4"
                value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-green-500 dark:text-white transition-colors resize-none"
                placeholder="Câu chuyện hoặc thông tin chi tiết về bé..."
              ></textarea>
            </div>

            {/* Images Upload (Only for Create or as separate add) */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <Upload size={16} /> Hình ảnh
              </label>
              <input 
                type="file" multiple accept="image/*"
                onChange={handleImageChange}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-green-500 dark:text-white transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
              />
              <p className="text-xs text-slate-500">
                {animal ? '* Chọn ảnh mới sẽ thêm vào (hoặc thay thế) ảnh hiện tại.' : '* Vui lòng chọn ít nhất 1 ảnh để bé dễ thương hơn.'}
              </p>
            </div>

          </form>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-zinc-800 flex justify-end gap-3 bg-slate-50 dark:bg-zinc-950/50">
          <button 
            type="button" onClick={onClose} disabled={saving}
            className="px-5 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-zinc-800 transition-colors"
          >
            Hủy
          </button>
          <button 
            form="animal-form" type="submit" disabled={saving}
            className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-green-500/30 transform hover:-translate-y-1 transition-all"
          >
            {saving && <Loader2 className="animate-spin" size={18} />}
            {animal ? 'Lưu cập nhật' : 'Tạo mới'}
          </button>
        </div>

      </div>
    </div>
  );
}
