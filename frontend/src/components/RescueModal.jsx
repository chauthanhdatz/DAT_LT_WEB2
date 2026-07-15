import React, { useState, useEffect } from 'react';
import { X, Loader2, ShieldAlert } from 'lucide-react';

export default function RescueModal({ isOpen, onClose, onSave, rescue, animals }) {
  const [formData, setFormData] = useState({
    animal: null,
    location: '',
    reporterName: '',
    reporterPhone: '',
    reporterEmail: '',
    description: '',
    imageUrl: '',
    cost: '',
    note: '',
    status: 'REPORTED',
  });
  
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (rescue) {
      setFormData({
        animal: rescue.animal ? { id: rescue.animal.id } : null,
        location: rescue.location || '',
        reporterName: rescue.reporterName || '',
        reporterPhone: rescue.reporterPhone || '',
        reporterEmail: rescue.reporterEmail || '',
        description: rescue.description || '',
        imageUrl: rescue.imageUrl || '',
        cost: rescue.cost || '',
        note: rescue.note || '',
        status: rescue.status || 'REPORTED',
      });
    } else {
      setFormData({
        animal: null,
        location: '',
        reporterName: '',
        reporterPhone: '',
        reporterEmail: '',
        description: '',
        imageUrl: '',
        cost: '',
        note: '',
        status: 'REPORTED',
      });
    }
  }, [rescue, isOpen, animals]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Clean up empty cost
      const dataToSave = { ...formData };
      if (dataToSave.cost === '') dataToSave.cost = null;
      else dataToSave.cost = parseFloat(dataToSave.cost);
      
      await onSave(dataToSave);
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-white dark:bg-zinc-900 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-zinc-800">
          <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-2">
            <ShieldAlert className="text-red-500" />
            {rescue ? 'Chỉnh sửa ca cứu hộ' : 'Tạo ca cứu hộ mới'}
          </h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          <form id="rescue-form" onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Hình ảnh (Nếu có) */}
              {formData.imageUrl && (
                <div className="md:col-span-2 flex justify-center mb-4">
                  <div className="relative group rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-800">
                    <img src={formData.imageUrl} alt="Rescue" className="max-h-64 object-contain bg-slate-50 dark:bg-zinc-950" />
                    <div className="absolute top-2 left-2 bg-black/60 text-white text-xs font-bold px-2 py-1 rounded">Ảnh hiện trường</div>
                  </div>
                </div>
              )}

              {/* Tình trạng thú cưng (Mô tả) */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Tình trạng / Mô tả báo cáo</label>
                <textarea 
                  rows="2"
                  value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-red-500 dark:text-white transition-colors resize-none"
                  placeholder="Mô tả tình trạng bé..."
                ></textarea>
              </div>
              
              {/* Động vật (Animal) - Tùy chọn */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span>Hồ sơ thú cưng liên kết</span>
                  {formData.status === 'COMPLETED' && !formData.animal && (
                    <span className="text-xs font-bold text-red-500">Cần nhập chuồng (Tạo hồ sơ thú cưng)</span>
                  )}
                </label>
                <select 
                  value={formData.animal?.id || ''} 
                  onChange={e => setFormData({...formData, animal: e.target.value ? { id: e.target.value } : null})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-red-500 dark:text-white transition-colors"
                >
                  <option value="">-- Chưa liên kết (Chưa nhập chuồng) --</option>
                  {animals.map((a) => (
                    <option key={a.id} value={a.id}>{a.name} ({a.species})</option>
                  ))}
                </select>
                <p className="text-xs text-slate-500">Chỉ cần liên kết khi ca cứu hộ đã thành công và đưa thú cưng về trạm.</p>
              </div>

              {/* Địa điểm */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Địa điểm *</label>
                <input 
                  type="text" required
                  value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-red-500 dark:text-white transition-colors"
                  placeholder="Nhập địa điểm tìm thấy..."
                />
              </div>

              {/* Người báo tin */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Người báo tin</label>
                <input 
                  type="text" 
                  value={formData.reporterName} onChange={e => setFormData({...formData, reporterName: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-red-500 dark:text-white transition-colors"
                  placeholder="Tên người báo..."
                />
              </div>

              {/* Số điện thoại */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">SĐT báo tin</label>
                <input 
                  type="text" 
                  value={formData.reporterPhone} onChange={e => setFormData({...formData, reporterPhone: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-red-500 dark:text-white transition-colors"
                  placeholder="SĐT..."
                />
              </div>

              {/* Email */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Email người báo</label>
                <input 
                  type="email" 
                  value={formData.reporterEmail} onChange={e => setFormData({...formData, reporterEmail: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-red-500 dark:text-white transition-colors"
                  placeholder="Email liên hệ (nếu có)..."
                />
              </div>

              {/* Trạng thái */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Trạng thái xử lý</label>
                <select 
                  value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-red-500 dark:text-white transition-colors"
                >
                  <option value="REPORTED">Mới báo cáo (Chờ xử lý)</option>
                  <option value="ASSIGNED">Đã phân công</option>
                  <option value="IN_PROGRESS">Đang đi cứu hộ</option>
                  <option value="COMPLETED">Đã cứu thành công</option>
                  <option value="CANCELLED">Đã hủy / Không tìm thấy</option>
                </select>
              </div>

              {/* Chi phí */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Chi phí (VNĐ)</label>
                <input 
                  type="number" 
                  value={formData.cost} onChange={e => setFormData({...formData, cost: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-red-500 dark:text-white transition-colors"
                  placeholder="0"
                />
              </div>

              {/* Ghi chú */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Ghi chú thêm</label>
                <textarea 
                  rows="3"
                  value={formData.note} onChange={e => setFormData({...formData, note: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-red-500 dark:text-white transition-colors resize-none"
                  placeholder="Tình trạng, dụng cụ cần mang theo..."
                ></textarea>
              </div>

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
            form="rescue-form" type="submit" disabled={saving}
            className="flex items-center gap-2 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-red-500/30 transform hover:-translate-y-1 transition-all"
          >
            {saving && <Loader2 className="animate-spin" size={18} />}
            {rescue ? 'Lưu cập nhật' : 'Tạo mới'}
          </button>
        </div>

      </div>
    </div>
  );
}
