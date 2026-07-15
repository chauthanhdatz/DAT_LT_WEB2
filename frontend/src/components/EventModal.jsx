import React, { useState, useEffect } from 'react';
import { X, Loader2, BookOpen, UploadCloud } from 'lucide-react';
import { fileAPI } from '../services/api';
import { getFullImageUrl } from '../utils/imageUtils';

export default function EventModal({ isOpen, onClose, onSave, event }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    imageUrl: '',
    location: '',
    startDate: '',
    endDate: '',
    maxParticipants: '',
    status: 'UPCOMING',
  });
  
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  // Helper to convert datetime for input type="datetime-local"
  const formatDateTime = (dt) => {
    if (!dt) return '';
    const date = new Date(dt);
    if (isNaN(date.getTime())) return '';
    const pad = (n) => n.toString().padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  };

  useEffect(() => {
    if (event) {
      setFormData({
        title: event.title || '',
        description: event.description || '',
        imageUrl: event.imageUrl || '',
        location: event.location || '',
        startDate: formatDateTime(event.startDate),
        endDate: formatDateTime(event.endDate),
        maxParticipants: event.maxParticipants || '',
        status: event.status || 'UPCOMING',
      });
      setImagePreview(event.imageUrl ? getFullImageUrl(event.imageUrl) : '');
    } else {
      setFormData({
        title: '',
        description: '',
        imageUrl: '',
        location: '',
        startDate: '',
        endDate: '',
        maxParticipants: '',
        status: 'UPCOMING',
      });
      setImagePreview('');
    }
    setImageFile(null);
  }, [event, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let uploadedUrl = formData.imageUrl;
      if (imageFile) {
        const uploadRes = await fileAPI.upload(imageFile);
        uploadedUrl = uploadRes.data.data.url;
      }

      const dataToSave = { ...formData, imageUrl: uploadedUrl };
      if (dataToSave.maxParticipants === '') dataToSave.maxParticipants = null;
      else dataToSave.maxParticipants = parseInt(dataToSave.maxParticipants);

      // Also ensure startDate is proper LocalDateTime format for Spring Boot:
      // Typically Spring boot expects yyyy-MM-dd'T'HH:mm:ss
      if (dataToSave.startDate) {
         if (dataToSave.startDate.length === 16) dataToSave.startDate += ':00';
      }
      if (dataToSave.endDate) {
         if (dataToSave.endDate.length === 16) dataToSave.endDate += ':00';
      } else {
         dataToSave.endDate = null;
      }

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
            <BookOpen className="text-blue-500" />
            {event ? 'Chỉnh sửa Sự kiện' : 'Thêm Sự kiện mới'}
          </h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          <form id="event-form" onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Tiêu đề */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Tên sự kiện *</label>
                <input 
                  type="text" required
                  value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-blue-500 dark:text-white transition-colors"
                  placeholder="Nhập tên sự kiện..."
                />
              </div>

              {/* Bắt đầu */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Bắt đầu *</label>
                <input 
                  type="datetime-local" required
                  value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-blue-500 dark:text-white transition-colors"
                />
              </div>

              {/* Kết thúc */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Kết thúc</label>
                <input 
                  type="datetime-local" 
                  value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-blue-500 dark:text-white transition-colors"
                />
              </div>

              {/* Địa điểm */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Địa điểm</label>
                <input 
                  type="text" 
                  value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-blue-500 dark:text-white transition-colors"
                  placeholder="Địa điểm tổ chức..."
                />
              </div>

              {/* Tải ảnh lên */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Ảnh sự kiện</label>
                <div className="flex items-center gap-4">
                  <div 
                    className="w-32 h-32 rounded-xl bg-slate-100 dark:bg-zinc-800 border-2 border-dashed border-slate-300 dark:border-zinc-700 flex flex-col items-center justify-center overflow-hidden relative group cursor-pointer hover:border-blue-500 transition-colors"
                    onClick={() => document.getElementById('eventImageInput').click()}
                  >
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-slate-400">
                        <UploadCloud size={24} className="mb-2" />
                        <span className="text-xs">Tải ảnh lên</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/50 hidden group-hover:flex items-center justify-center transition-all">
                      <span className="text-white text-xs font-bold">Đổi ảnh</span>
                    </div>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">Nhấn vào ô bên trái để chọn ảnh bìa cho sự kiện (Định dạng: JPG, PNG).</p>
                    <input 
                      id="eventImageInput"
                      type="file" 
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          setImageFile(file);
                          setImagePreview(URL.createObjectURL(file));
                        }
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Số lượng tham gia */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Số lượng tối đa</label>
                <input 
                  type="number" 
                  value={formData.maxParticipants} onChange={e => setFormData({...formData, maxParticipants: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-blue-500 dark:text-white transition-colors"
                  placeholder="Để trống nếu không giới hạn"
                />
              </div>

              {/* Trạng thái */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Trạng thái</label>
                <select 
                  value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-blue-500 dark:text-white transition-colors"
                >
                  <option value="UPCOMING">Sắp diễn ra</option>
                  <option value="ONGOING">Đang diễn ra</option>
                  <option value="COMPLETED">Đã kết thúc</option>
                  <option value="CANCELLED">Đã hủy</option>
                </select>
              </div>

              {/* Mô tả */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Mô tả sự kiện</label>
                <textarea 
                  rows="4"
                  value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-blue-500 dark:text-white transition-colors resize-none"
                  placeholder="Chi tiết sự kiện..."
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
            form="event-form" type="submit" disabled={saving}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-blue-500/30 transform hover:-translate-y-1 transition-all"
          >
            {saving && <Loader2 className="animate-spin" size={18} />}
            {event ? 'Lưu cập nhật' : 'Tạo mới'}
          </button>
        </div>

      </div>
    </div>
  );
}
