import React, { useState, useEffect } from 'react';
import { X, Loader2, Image as ImageIcon, Type, AlignLeft } from 'lucide-react';
import toast from 'react-hot-toast';

export default function NewsModal({ isOpen, onClose, news, onSave }) {
  const [formData, setFormData] = useState({
    title: '',
    summary: '',
    content: '',
    imageUrl: '',
    published: false
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (news) {
      setFormData({
        title: news.title || '',
        summary: news.summary || '',
        content: news.content || '',
        imageUrl: news.imageUrl || '',
        published: news.published || false
      });
    } else {
      setFormData({
        title: '',
        summary: '',
        content: '',
        imageUrl: '',
        published: false
      });
    }
  }, [news, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.content) {
      toast.error('Vui lòng điền tiêu đề và nội dung bài viết!');
      return;
    }
    setSaving(true);
    try {
      const dataToSave = { ...formData };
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
        <div className="p-6 border-b border-slate-100 dark:border-zinc-800 flex justify-between items-center bg-slate-50 dark:bg-zinc-950/50">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Type className="text-blue-500" /> 
            {news ? 'Chỉnh sửa Tin Tức' : 'Đăng Tin Tức Mới'}
          </h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-200 dark:hover:bg-zinc-800 rounded-xl transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
          <form id="news-form" onSubmit={handleSubmit} className="space-y-6">
            
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Tiêu đề bài viết *</label>
              <input 
                type="text" required
                value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-blue-500 dark:text-white transition-colors"
                placeholder="Nhập tiêu đề..."
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <ImageIcon size={16} /> URL Ảnh Bìa
              </label>
              <input 
                type="url" 
                value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-blue-500 dark:text-white transition-colors"
                placeholder="https://example.com/image.jpg"
              />
              {formData.imageUrl && (
                <div className="mt-2 rounded-xl overflow-hidden border border-slate-200 dark:border-zinc-800 h-32 relative">
                  <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover" 
                    onError={(e) => { e.target.src = 'https://placehold.co/600x400/png?text=L%E1%BB%97i+%E1%BA%A2nh'; }}
                  />
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Tóm tắt</label>
              <textarea 
                rows="2"
                value={formData.summary} onChange={e => setFormData({...formData, summary: e.target.value})}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-blue-500 dark:text-white transition-colors resize-none"
                placeholder="Đoạn tóm tắt ngắn hiển thị ngoài danh sách..."
              ></textarea>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <AlignLeft size={16} /> Nội dung chi tiết (Hỗ trợ HTML) *
              </label>
              <textarea 
                required rows="8"
                value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-blue-500 dark:text-white transition-colors resize-none font-mono text-sm"
                placeholder="<p>Nhập nội dung HTML vào đây...</p>"
              ></textarea>
            </div>

            <div className="flex items-center gap-3">
              <input 
                type="checkbox" 
                id="publishedStatus"
                checked={formData.published}
                onChange={e => setFormData({...formData, published: e.target.checked})}
                className="w-5 h-5 accent-blue-500 cursor-pointer rounded"
              />
              <label htmlFor="publishedStatus" className="text-sm font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                Xuất bản ngay lập tức
              </label>
            </div>

          </form>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-100 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950/50 flex justify-end gap-3">
          <button 
            type="button" onClick={onClose} disabled={saving}
            className="px-6 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-zinc-800 transition-colors"
          >
            Hủy
          </button>
          <button 
            type="submit" form="news-form" disabled={saving}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-8 py-2.5 rounded-xl font-bold shadow-lg shadow-blue-500/30 transform hover:-translate-y-1 transition-all"
          >
            {saving && <Loader2 className="animate-spin" size={18} />}
            Lưu Tin Tức
          </button>
        </div>
      </div>
    </div>
  );
}
