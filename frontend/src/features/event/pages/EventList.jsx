import React, { useState, useEffect } from 'react';
import { eventAPI } from '../../../services/api';
import { Calendar, MapPin, Users, Loader2, ArrowRight, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { getFullImageUrl } from '../../../utils/imageUtils';

export default function EventList() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ALL'); // 'ALL', 'UPCOMING', 'COMPLETED'
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await eventAPI.getAll({ page: 0, size: 100 });
      setEvents(res.data.data.content || []);
    } catch (error) {
      toast.error('Lỗi khi tải danh sách sự kiện!');
    } finally {
      setLoading(false);
    }
  };

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          event.location?.toLowerCase().includes(searchTerm.toLowerCase());
    
    let matchesTab = true;
    if (activeTab === 'UPCOMING') {
      matchesTab = event.status === 'UPCOMING' || event.status === 'ONGOING';
    } else if (activeTab === 'COMPLETED') {
      matchesTab = event.status === 'COMPLETED' || event.status === 'CANCELLED';
    }
    
    return matchesSearch && matchesTab;
  });

  return (
    <div className="pt-24 pb-20 px-4 min-h-screen bg-slate-50 dark:bg-zinc-950 transition-colors">
      <div className="container mx-auto max-w-7xl">
        
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto mb-12 animate-fadeInUp">
          <div className="mx-auto w-16 h-16 bg-purple-100 dark:bg-purple-500/20 rounded-full flex items-center justify-center mb-4">
            <Calendar size={32} className="text-purple-500" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-slate-800 dark:text-white mb-4">
            Sự kiện & Hoạt động
          </h1>
          <p className="text-lg text-slate-500 dark:text-slate-400">
            Tham gia cùng PawFund trong các sự kiện gây quỹ, ngày hội nhận nuôi và các buổi hướng dẫn chăm sóc thú cưng.
          </p>
        </div>

        {/* Filter & Search */}
        <div className="bg-white dark:bg-zinc-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-800 mb-10 flex flex-col md:flex-row gap-4 animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
          <div className="relative flex-1">
            <input 
              type="text" 
              placeholder="Tìm kiếm sự kiện theo tên, địa điểm..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-purple-500 dark:text-white transition-colors"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
            {['ALL', 'UPCOMING', 'COMPLETED'].map((tab) => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 font-bold rounded-xl transition-colors whitespace-nowrap ${
                  activeTab === tab 
                    ? 'bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-500/30' 
                    : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800'
                }`}
              >
                {tab === 'ALL' ? 'Tất cả' : tab === 'UPCOMING' ? 'Sắp diễn ra' : 'Đã kết thúc'}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-32">
            <Loader2 className="animate-spin text-purple-500" size={48} />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredEvents.length === 0 ? (
              <div className="col-span-full text-center py-20 bg-white dark:bg-zinc-900 rounded-3xl border border-slate-100 dark:border-zinc-800">
                <p className="text-slate-500 text-lg font-medium">Không tìm thấy sự kiện nào phù hợp.</p>
              </div>
            ) : (
              filteredEvents.map((event, index) => {
                const isCompleted = event.status === 'COMPLETED' || event.status === 'CANCELLED';
                const isFull = event.maxParticipants && event.currentParticipants >= event.maxParticipants;
                const progress = event.maxParticipants ? Math.min(100, Math.round(((event.currentParticipants || 0) / event.maxParticipants) * 100)) : 0;

                return (
                  <Link 
                    to={`/events/${event.id}`}
                    key={event.id} 
                    className="group bg-white dark:bg-zinc-900 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl border border-slate-100 dark:border-zinc-800 transform hover:-translate-y-2 transition-all duration-300 animate-fadeInUp flex flex-col"
                    style={{ animationDelay: `${0.1 * (index % 10)}s` }}
                  >
                    <div className="relative h-56 bg-slate-200 dark:bg-zinc-800 overflow-hidden">
                      {event.imageUrl ? (
                        <img 
                          src={getFullImageUrl(event.imageUrl)} 
                          alt={event.title} 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Calendar size={48} className="text-slate-400" />
                        </div>
                      )}
                      
                      {/* Status Badge */}
                      <div className="absolute top-4 right-4">
                        <span className={`px-3 py-1.5 rounded-full text-xs font-bold shadow-lg backdrop-blur-md ${
                          isCompleted ? 'bg-slate-500/90 text-white' :
                          event.status === 'ONGOING' ? 'bg-orange-500/90 text-white' :
                          'bg-purple-500/90 text-white'
                        }`}>
                          {isCompleted ? 'ĐÃ KẾT THÚC' : event.status === 'ONGOING' ? 'ĐANG DIỄN RA' : 'SẮP DIỄN RA'}
                        </span>
                      </div>

                      {/* Calendar Badge */}
                      <div className="absolute -bottom-4 left-6 bg-white dark:bg-zinc-900 px-4 py-2 rounded-xl shadow-lg border border-slate-100 dark:border-zinc-800 text-center flex flex-col items-center">
                        <span className="text-[10px] font-bold text-slate-500 uppercase">Tháng {new Date(event.startDate).getMonth() + 1}</span>
                        <span className="text-2xl font-black text-purple-600 leading-none">{new Date(event.startDate).getDate()}</span>
                      </div>
                    </div>

                    <div className="p-6 pt-8 flex-1 flex flex-col">
                      <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-4 line-clamp-2 group-hover:text-purple-600 transition-colors">
                        {event.title}
                      </h3>
                      
                      <div className="space-y-3 mb-6">
                        <div className="flex items-start gap-3 text-slate-600 dark:text-slate-400 text-sm">
                          <Clock size={18} className="text-purple-400 shrink-0 mt-0.5" />
                          <div>
                            <div>{new Date(event.startDate).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} {event.endDate ? ' - ' + new Date(event.endDate).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : ''}</div>
                            {event.endDate && <div className="text-xs text-slate-400 mt-0.5">Đến {new Date(event.endDate).toLocaleDateString('vi-VN')}</div>}
                          </div>
                        </div>

                        <div className="flex items-start gap-3 text-slate-600 dark:text-slate-400 text-sm">
                          <MapPin size={18} className="text-purple-400 shrink-0 mt-0.5" />
                          <span className="line-clamp-2">{event.location}</span>
                        </div>
                        
                        <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400 text-sm">
                          <Users size={18} className="text-purple-400 shrink-0" />
                          <div className="flex-1">
                            {event.maxParticipants ? (
                              <div>
                                <div className="flex justify-between text-xs mb-1">
                                  <span>{event.currentParticipants || 0} người</span>
                                  <span>Tối đa {event.maxParticipants}</span>
                                </div>
                                <div className="w-full h-1.5 bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                                  <div 
                                    className={`h-full rounded-full ${isFull ? 'bg-red-500' : 'bg-purple-500'}`}
                                    style={{ width: `${progress}%` }}
                                  />
                                </div>
                              </div>
                            ) : (
                              <span>Không giới hạn số lượng</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="mt-auto pt-4 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                        <span className={`text-sm font-bold ${isCompleted ? 'text-slate-400' : isFull ? 'text-red-500' : 'text-purple-600'}`}>
                          {isCompleted ? 'Sự kiện đã khép lại' : isFull ? 'Đã hết chỗ' : 'Đăng ký ngay'}
                        </span>
                        <ArrowRight size={20} className={`transform group-hover:translate-x-1 transition-transform ${isCompleted ? 'text-slate-400' : 'text-purple-500'}`} />
                      </div>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
