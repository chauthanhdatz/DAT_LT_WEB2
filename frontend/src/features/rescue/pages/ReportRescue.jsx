import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { rescueAPI, fileAPI } from '../../../services/api';
import { AlertCircle, Camera, MapPin, User, Phone, Mail, Loader2, Info } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ReportRescue() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  
  const [formData, setFormData] = useState({
    location: '',
    reporterName: '',
    reporterPhone: '',
    reporterEmail: '',
    description: '',
    imageFile: null
  });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Kích thước ảnh phải nhỏ hơn 5MB');
        return;
      }
      setFormData({ ...formData, imageFile: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.location || !formData.reporterName || !formData.reporterPhone) {
      toast.error('Vui lòng điền đầy đủ các thông tin bắt buộc (*)');
      return;
    }

    setLoading(true);
    try {
      let imageUrl = null;
      if (formData.imageFile) {
        const uploadRes = await fileAPI.upload(formData.imageFile);
        imageUrl = uploadRes.data.data.url;
      }

      const rescuePayload = {
        location: formData.location,
        reporterName: formData.reporterName,
        reporterPhone: formData.reporterPhone,
        reporterEmail: formData.reporterEmail,
        description: formData.description,
        imageUrl: imageUrl,
        status: 'REPORTED'
      };

      await rescueAPI.report(rescuePayload);
      toast.success('Báo cáo cứu hộ thành công! Đội cứu hộ sẽ liên hệ bạn sớm nhất.');
      navigate('/rescues');
    } catch (error) {
      toast.error('Có lỗi xảy ra khi gửi báo cáo. Vui lòng thử lại.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-24 pb-20 px-4 min-h-screen bg-slate-50 dark:bg-zinc-950 transition-colors">
      <div className="container mx-auto max-w-3xl">
        
        <div className="bg-red-50 dark:bg-red-500/10 border-l-4 border-red-500 p-6 rounded-2xl mb-8 animate-fadeInUp">
          <div className="flex gap-4">
            <AlertCircle className="text-red-500 shrink-0 mt-1" size={28} />
            <div>
              <h2 className="text-xl font-black text-red-600 dark:text-red-400 mb-2">Báo Cáo Khẩn Cấp</h2>
              <p className="text-red-700/80 dark:text-red-300/80 text-sm">
                Nếu bạn phát hiện động vật bị bỏ rơi, đi lạc hoặc đang trong tình trạng nguy hiểm, vui lòng cung cấp thông tin chi tiết nhất có thể để đội cứu hộ dễ dàng định vị và hỗ trợ kịp thời.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-xl overflow-hidden border border-slate-100 dark:border-zinc-800 animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
          <div className="p-8">
            <h1 className="text-3xl font-black text-slate-800 dark:text-white mb-8 border-b border-slate-100 dark:border-zinc-800 pb-4">Điền Thông Tin Cứu Hộ</h1>
            
            <form onSubmit={handleSubmit} className="space-y-8">
              
              {/* Image Upload */}
              <div className="space-y-3">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Hình ảnh hiện trường</label>
                <div className="relative border-2 border-dashed border-slate-300 dark:border-zinc-700 rounded-2xl p-8 text-center hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer group">
                  <input 
                    type="file" accept="image/*" onChange={handleImageChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  {imagePreview ? (
                    <div className="relative h-64 w-full rounded-xl overflow-hidden">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-contain" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <p className="text-white font-bold flex items-center gap-2"><Camera size={20} /> Thay đổi ảnh</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 bg-slate-100 dark:bg-zinc-800 rounded-full flex items-center justify-center text-slate-400 group-hover:text-red-500 group-hover:bg-red-50 transition-colors">
                        <Camera size={32} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-700 dark:text-slate-300">Bấm để tải ảnh lên</p>
                        <p className="text-sm text-slate-500 mt-1">PNG, JPG, GIF (Max 5MB)</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Location */}
              <div className="space-y-3">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <MapPin size={18} className="text-red-500" /> Địa điểm phát hiện *
                </label>
                <input 
                  type="text" required
                  value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})}
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-red-500 dark:text-white transition-colors"
                  placeholder="Ghi rõ số nhà, tên đường, phường/xã, quận/huyện..."
                />
              </div>

              {/* Description */}
              <div className="space-y-3">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <Info size={18} className="text-blue-500" /> Tình trạng thú cưng
                </label>
                <textarea 
                  rows="4"
                  value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-red-500 dark:text-white transition-colors resize-none"
                  placeholder="Ví dụ: Bé chó con bị thương ở chân trái, rất nhát người, đang nằm dưới gầm xe hơi..."
                ></textarea>
              </div>

              {/* Contact Info */}
              <div className="bg-slate-50 dark:bg-zinc-950/50 p-6 rounded-2xl border border-slate-100 dark:border-zinc-800 space-y-6">
                <h3 className="font-bold text-slate-800 dark:text-white text-lg">Thông tin liên hệ của bạn</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                      <User size={16} className="text-slate-400" /> Họ và Tên *
                    </label>
                    <input 
                      type="text" required
                      value={formData.reporterName} onChange={e => setFormData({...formData, reporterName: e.target.value})}
                      className="w-full px-4 py-3 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-red-500 dark:text-white transition-colors"
                      placeholder="Nhập tên của bạn"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                      <Phone size={16} className="text-slate-400" /> Số điện thoại *
                    </label>
                    <input 
                      type="tel" required
                      value={formData.reporterPhone} onChange={e => setFormData({...formData, reporterPhone: e.target.value})}
                      className="w-full px-4 py-3 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-red-500 dark:text-white transition-colors"
                      placeholder="SĐT để đội cứu hộ liên hệ"
                    />
                  </div>
                </div>
              </div>

              {/* Submit */}
              <button 
                type="submit" disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-4 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white rounded-xl font-black text-lg shadow-xl shadow-red-500/30 transform hover:-translate-y-1 transition-all"
              >
                {loading ? <Loader2 className="animate-spin" size={24} /> : <AlertCircle size={24} />}
                Gửi Yêu Cầu Cứu Hộ Ngay
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
