import React from 'react';
import { X, MapPin, Phone, User, Calendar, DollarSign, Activity } from 'lucide-react';
import { getFullImageUrl } from '../utils/imageUtils';

export default function RescueViewModal({ isOpen, onClose, rescue }) {
  if (!isOpen || !rescue) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-white dark:bg-zinc-900 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-zinc-800">
          <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-2">
            Chi tiết ca cứu hộ
          </h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          <div className="space-y-6">
            
            {/* Ảnh hiện trường */}
            {rescue.imageUrl && (
              <div className="w-full flex justify-center">
                <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-800">
                  <img src={getFullImageUrl(rescue.imageUrl)} alt="Rescue" className="max-h-80 object-contain bg-slate-50 dark:bg-zinc-950" />
                  <div className="absolute top-2 left-2 bg-black/60 text-white text-xs font-bold px-2 py-1 rounded">Ảnh hiện trường</div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Thông tin cơ bản */}
              <div className="space-y-4">
                <h3 className="font-bold text-lg text-slate-800 dark:text-white border-b border-slate-100 dark:border-zinc-800 pb-2">Thông tin cơ bản</h3>
                
                <div className="flex items-start gap-3 text-slate-600 dark:text-slate-300">
                  <Activity className="text-red-500 shrink-0 mt-0.5" size={18} />
                  <div>
                    <span className="block text-xs font-semibold text-slate-400 uppercase">Trạng thái</span>
                    <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-bold ${
                        rescue.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                        rescue.status === 'IN_PROGRESS' ? 'bg-orange-100 text-orange-700' :
                        rescue.status === 'CANCELLED' ? 'bg-slate-100 text-slate-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {rescue.status === 'COMPLETED' ? 'Hoàn thành' : 
                         rescue.status === 'IN_PROGRESS' ? 'Đang xử lý' : 
                         rescue.status === 'CANCELLED' ? 'Đã hủy' : 'Chờ xử lý'}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-slate-600 dark:text-slate-300">
                  <Calendar className="text-blue-500 shrink-0 mt-0.5" size={18} />
                  <div>
                    <span className="block text-xs font-semibold text-slate-400 uppercase">Ngày ghi nhận</span>
                    <span className="font-medium">{new Date(rescue.rescueDate).toLocaleString('vi-VN')}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-slate-600 dark:text-slate-300">
                  <MapPin className="text-orange-500 shrink-0 mt-0.5" size={18} />
                  <div>
                    <span className="block text-xs font-semibold text-slate-400 uppercase">Địa điểm</span>
                    <span className="font-medium">{rescue.location}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-slate-600 dark:text-slate-300">
                  <DollarSign className="text-emerald-500 shrink-0 mt-0.5" size={18} />
                  <div>
                    <span className="block text-xs font-semibold text-slate-400 uppercase">Chi phí dự kiến/thực tế</span>
                    <span className="font-medium">{rescue.cost ? `${rescue.cost.toLocaleString('vi-VN')} VNĐ` : 'Chưa cập nhật'}</span>
                  </div>
                </div>
              </div>

              {/* Thông tin người báo */}
              <div className="space-y-4">
                <h3 className="font-bold text-lg text-slate-800 dark:text-white border-b border-slate-100 dark:border-zinc-800 pb-2">Người báo tin</h3>
                
                <div className="flex items-start gap-3 text-slate-600 dark:text-slate-300">
                  <User className="text-purple-500 shrink-0 mt-0.5" size={18} />
                  <div>
                    <span className="block text-xs font-semibold text-slate-400 uppercase">Họ tên</span>
                    <span className="font-medium">{rescue.reporterName || 'Ẩn danh'}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-slate-600 dark:text-slate-300">
                  <Phone className="text-indigo-500 shrink-0 mt-0.5" size={18} />
                  <div>
                    <span className="block text-xs font-semibold text-slate-400 uppercase">Số điện thoại</span>
                    <span className="font-medium">{rescue.reporterPhone || 'Không cung cấp'}</span>
                  </div>
                </div>

                {rescue.reporterEmail && (
                  <div className="flex items-start gap-3 text-slate-600 dark:text-slate-300">
                    <span className="text-pink-500 shrink-0 mt-0.5 w-[18px] text-center">@</span>
                    <div>
                      <span className="block text-xs font-semibold text-slate-400 uppercase">Email</span>
                      <span className="font-medium">{rescue.reporterEmail}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Chi tiết nội dung */}
            <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-zinc-800">
              {rescue.description && (
                <div>
                  <span className="block text-xs font-semibold text-slate-400 uppercase mb-2">Tình trạng / Mô tả báo cáo</span>
                  <div className="p-4 bg-slate-50 dark:bg-zinc-950 rounded-xl border border-slate-100 dark:border-zinc-800 text-slate-700 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
                    {rescue.description}
                  </div>
                </div>
              )}

              {rescue.note && (
                <div>
                  <span className="block text-xs font-semibold text-slate-400 uppercase mb-2">Ghi chú của Admin</span>
                  <div className="p-4 bg-yellow-50 dark:bg-yellow-500/10 rounded-xl border border-yellow-100 dark:border-yellow-500/20 text-yellow-800 dark:text-yellow-200 text-sm leading-relaxed whitespace-pre-wrap">
                    {rescue.note}
                  </div>
                </div>
              )}

              {rescue.animal && (
                <div>
                  <span className="block text-xs font-semibold text-slate-400 uppercase mb-2">Hồ sơ thú cưng đã liên kết</span>
                  <div className="p-4 bg-blue-50 dark:bg-blue-500/10 rounded-xl border border-blue-100 dark:border-blue-500/20 text-blue-800 dark:text-blue-200 text-sm">
                    <span className="font-bold">{rescue.animal.name}</span> ({rescue.animal.species}) - Mã ID: {rescue.animal.id}
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-zinc-800 flex justify-end bg-slate-50 dark:bg-zinc-950/50">
          <button 
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl font-bold bg-slate-200 dark:bg-zinc-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-zinc-700 transition-colors"
          >
            Đóng
          </button>
        </div>

      </div>
    </div>
  );
}
