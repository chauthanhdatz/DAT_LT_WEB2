import React, { useState, useEffect } from 'react';
import { rescueAPI } from '../../../services/api';
import { Link } from 'react-router-dom';
import { ShieldAlert, MapPin, Phone, User, Loader2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { getFullImageUrl } from '../../../utils/imageUtils';

export default function RescueList() {
  const [rescues, setRescues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ACTIVE'); // 'ACTIVE' or 'COMPLETED'

  useEffect(() => {
    fetchRescues();
  }, []);

  const fetchRescues = async () => {
    try {
      setLoading(true);
      const res = await rescueAPI.getAll({ page: 0, size: 20 });
      setRescues(res.data.data.content || []);
    } catch (error) {
      toast.error('Lỗi khi tải danh sách cứu hộ!');
    } finally {
      setLoading(false);
    }
  };

  // Hàm ẩn số điện thoại
  const maskPhone = (phone) => {
    if (!phone) return 'N/A';
    if (phone.length < 7) return phone;
    return phone.slice(0, 4) + '***' + phone.slice(-3);
  };

  return (
    <div className="pt-24 pb-20 px-4 min-h-screen bg-slate-50 dark:bg-zinc-950 transition-colors">
      <div className="container mx-auto max-w-7xl">
        
        <div className="text-center max-w-3xl mx-auto mb-12 animate-fadeInUp">
          <div className="mx-auto w-16 h-16 bg-red-100 dark:bg-red-500/20 rounded-full flex items-center justify-center mb-4">
            <ShieldAlert size={32} className="text-red-500" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-slate-800 dark:text-white mb-4">
            Nhật ký Cứu hộ
          </h1>
          <p className="text-lg text-slate-500 dark:text-slate-400 mb-8">
            Theo dõi các ca cứu hộ khẩn cấp đang được trung tâm xử lý và điều trị.
          </p>
          
          <Link 
            to="/rescues/report"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white px-8 py-4 rounded-2xl font-black shadow-xl shadow-red-500/30 transform hover:-translate-y-1 transition-all"
          >
            <AlertCircle size={24} /> Gửi Báo Cáo Cứu Hộ Ngay
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex justify-center gap-4 mb-10 animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
          <button 
            onClick={() => setActiveTab('ACTIVE')}
            className={`px-6 py-3 font-bold rounded-xl transition-colors ${
              activeTab === 'ACTIVE' 
                ? 'bg-red-50 text-red-600 dark:bg-red-500/20 dark:text-red-400 border border-red-200 dark:border-red-500/30' 
                : 'bg-white text-slate-500 dark:bg-zinc-900 dark:text-slate-400 border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800'
            }`}
          >
            Đang xử lý
          </button>
          <button 
            onClick={() => setActiveTab('COMPLETED')}
            className={`px-6 py-3 font-bold rounded-xl transition-colors ${
              activeTab === 'COMPLETED' 
                ? 'bg-green-50 text-green-600 dark:bg-green-500/20 dark:text-green-400 border border-green-200 dark:border-green-500/30' 
                : 'bg-white text-slate-500 dark:bg-zinc-900 dark:text-slate-400 border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800'
            }`}
          >
            Đã hoàn thành
          </button>
        </div>

        {(() => {
          const filteredRescues = rescues.filter(rescue => {
            if (activeTab === 'ACTIVE') {
              return rescue.status !== 'COMPLETED' && rescue.status !== 'CANCELLED';
            } else {
              return rescue.status === 'COMPLETED' || rescue.status === 'CANCELLED';
            }
          });

          return loading ? (
            <div className="flex justify-center items-center py-32">
              <Loader2 className="animate-spin text-red-500" size={48} />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRescues.length === 0 ? (
                <div className="col-span-full text-center py-20 bg-white dark:bg-zinc-900 rounded-3xl border border-slate-100 dark:border-zinc-800 shadow-sm animate-fadeInUp">
                  <p className="text-slate-500 text-lg font-medium">Hiện không có ca cứu hộ nào trong danh sách này.</p>
                </div>
              ) : (
                filteredRescues.map((rescue, index) => (
                <div 
                  key={rescue.id} 
                  className="bg-white dark:bg-zinc-900 rounded-3xl overflow-hidden shadow-sm border border-slate-100 dark:border-zinc-800 transform hover:-translate-y-2 transition-all duration-300 animate-fadeInUp"
                  style={{ animationDelay: `${0.1 * (index % 10)}s` }}
                >
                  {/* Ảnh báo cáo (Nếu có) */}
                  {rescue.imageUrl && (
                    <div className="w-full h-48 bg-slate-100 dark:bg-zinc-950 overflow-hidden relative">
                      <img 
                        src={getFullImageUrl(rescue.imageUrl)} 
                        alt="Rescue" 
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-4 left-4">
                        <span className={`px-3 py-1.5 text-xs font-bold rounded-full shadow-lg ${
                          rescue.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                          rescue.status === 'IN_PROGRESS' ? 'bg-orange-100 text-orange-700' :
                          'bg-red-500 text-white'
                        }`}>
                          {rescue.status === 'COMPLETED' ? 'Hoàn thành' : rescue.status === 'IN_PROGRESS' ? 'Đang xử lý' : 'Chờ xử lý'}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="p-6">
                    {/* Header: Nếu không có ảnh */}
                    {!rescue.imageUrl && (
                      <div className="flex justify-between items-start mb-4">
                        <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                          rescue.status === 'COMPLETED' ? 'bg-green-100 text-green-600 dark:bg-green-500/20' :
                          rescue.status === 'IN_PROGRESS' ? 'bg-orange-100 text-orange-600 dark:bg-orange-500/20' :
                          'bg-red-100 text-red-600 dark:bg-red-500/20'
                        }`}>
                          {rescue.status === 'COMPLETED' ? 'Hoàn thành' : rescue.status === 'IN_PROGRESS' ? 'Đang xử lý' : 'Chờ xử lý'}
                        </span>
                        <span className="text-xs text-slate-400 font-medium">
                          {new Date(rescue.rescueDate).toLocaleDateString('vi-VN')}
                        </span>
                      </div>
                    )}

                    {/* Ngày tháng (nếu có ảnh, status đã hiện trên ảnh) */}
                    {rescue.imageUrl && (
                      <div className="text-xs text-slate-400 font-medium mb-3 text-right">
                        {new Date(rescue.rescueDate).toLocaleDateString('vi-VN')}
                      </div>
                    )}

                    <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">
                      Ca cứu hộ: {rescue.animal?.name || 'Chưa rõ'}
                    </h3>

                    <div className="space-y-3 mt-4">
                      <div className="flex items-start gap-3 text-slate-600 dark:text-slate-400 text-sm">
                        <MapPin size={18} className="text-red-400 shrink-0 mt-0.5" />
                        <span className="line-clamp-2">{rescue.location}</span>
                      </div>
                      <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400 text-sm">
                        <User size={18} className="text-red-400 shrink-0" />
                        <span>Người báo tin: {rescue.reporterName || 'Ẩn danh'}</span>
                      </div>
                      {rescue.reporterPhone && (
                        <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400 text-sm">
                          <Phone size={18} className="text-red-400 shrink-0" />
                          <span>{maskPhone(rescue.reporterPhone)}</span>
                        </div>
                      )}
                    </div>

                    {rescue.description && (
                      <div className="mt-4 text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-zinc-950 p-3 rounded-xl border border-slate-100 dark:border-zinc-800">
                        <span className="font-semibold text-red-500">Tình trạng:</span> {rescue.description}
                      </div>
                    )}

                    {rescue.note && (
                      <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-500/10 rounded-xl border border-yellow-100 dark:border-yellow-500/20">
                        <p className="text-sm text-yellow-800 dark:text-yellow-200">
                          <span className="font-bold">Ghi chú (Admin):</span> {rescue.note}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )
        })()}
      </div>
    </div>
  );
}
