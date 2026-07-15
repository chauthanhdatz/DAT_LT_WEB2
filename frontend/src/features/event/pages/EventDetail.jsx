import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { eventAPI } from '../../../services/api';
import { getFullImageUrl } from '../../../utils/imageUtils';
import { Calendar, MapPin, Users, Loader2, ArrowLeft, Clock, Info, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../../context/AuthContext';

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);

  useEffect(() => {
    fetchEventDetail();
  }, [id]);

  const fetchEventDetail = async () => {
    try {
      setLoading(true);
      const res = await eventAPI.getById(id);
      setEvent(res.data.data);
    } catch (error) {
      toast.error('Không tìm thấy sự kiện!');
      navigate('/events');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!isAuthenticated) {
      toast.error('Vui lòng đăng nhập để đăng ký tham gia!');
      navigate('/login');
      return;
    }
    
    setIsRegistering(true);
    try {
      await eventAPI.registerEvent(id);
      setIsRegistered(true);
      toast.success('Đăng ký tham gia sự kiện thành công!');
      setEvent(prev => ({
        ...prev,
        currentParticipants: (prev.currentParticipants || 0) + 1
      }));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra khi đăng ký!');
    } finally {
      setIsRegistering(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-slate-50 dark:bg-zinc-950">
        <Loader2 className="animate-spin text-purple-500" size={48} />
      </div>
    );
  }

  if (!event) return null;

  const isFull = event.maxParticipants && event.currentParticipants >= event.maxParticipants;
  const isCompleted = event.status === 'COMPLETED' || event.status === 'CANCELLED';
  const progress = event.maxParticipants ? Math.min(100, Math.round(((event.currentParticipants || 0) / event.maxParticipants) * 100)) : 0;

  return (
    <div className="pt-24 pb-20 px-4 min-h-screen bg-slate-50 dark:bg-zinc-950 transition-colors">
      <div className="container mx-auto max-w-4xl">
        
        {/* Back button */}
        <Link 
          to="/events" 
          className="inline-flex items-center gap-2 text-slate-500 hover:text-purple-600 dark:hover:text-purple-400 mb-6 font-bold transition-colors"
        >
          <ArrowLeft size={20} /> Trở về danh sách sự kiện
        </Link>

        {/* Hero Section */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-sm border border-slate-100 dark:border-zinc-800 overflow-hidden mb-8 animate-fadeInUp">
          <div className="relative h-64 md:h-96 bg-slate-200 dark:bg-zinc-800">
            {event.imageUrl ? (
              <img 
                src={getFullImageUrl(event.imageUrl)} 
                alt={event.title} 
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Calendar size={64} className="text-slate-400" />
              </div>
            )}
            
            {/* Status Badge */}
            <div className="absolute top-4 right-4">
              <span className={`px-4 py-2 rounded-xl text-sm font-black shadow-lg backdrop-blur-md ${
                event.status === 'COMPLETED' ? 'bg-slate-500/90 text-white' :
                event.status === 'ONGOING' ? 'bg-orange-500/90 text-white' :
                'bg-purple-500/90 text-white'
              }`}>
                {event.status === 'COMPLETED' ? 'ĐÃ KẾT THÚC' : 
                 event.status === 'ONGOING' ? 'ĐANG DIỄN RA' : 'SẮP DIỄN RA'}
              </span>
            </div>
            
            {/* Date Badge */}
            <div className="absolute -bottom-6 left-8 bg-white dark:bg-zinc-900 px-6 py-4 rounded-2xl shadow-xl border border-slate-100 dark:border-zinc-800 text-center flex flex-col items-center justify-center">
              <span className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                Tháng {new Date(event.startDate).getMonth() + 1}
              </span>
              <span className="text-4xl font-black text-purple-600 dark:text-purple-500 leading-none my-1">
                {new Date(event.startDate).getDate()}
              </span>
            </div>
          </div>

          <div className="pt-12 p-8">
            <h1 className="text-3xl md:text-4xl font-black text-slate-800 dark:text-white mb-6 leading-tight">
              {event.title}
            </h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 bg-slate-50 dark:bg-zinc-950 p-6 rounded-2xl border border-slate-100 dark:border-zinc-800">
              <div className="space-y-4">
                <div className="flex items-start gap-3 text-slate-700 dark:text-slate-300">
                  <Clock size={24} className="text-purple-500 shrink-0" />
                  <div>
                    <p className="font-bold">Thời gian diễn ra</p>
                    <div className="text-sm text-slate-500 mt-1 space-y-1">
                      <p>
                        <span className="font-medium text-slate-600 dark:text-slate-400">Bắt đầu:</span> {new Date(event.startDate).toLocaleString('vi-VN', { 
                          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', 
                          hour: '2-digit', minute: '2-digit' 
                        })}
                      </p>
                      {event.endDate && (
                        <p>
                          <span className="font-medium text-slate-600 dark:text-slate-400">Kết thúc:</span> {new Date(event.endDate).toLocaleString('vi-VN', { 
                            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', 
                            hour: '2-digit', minute: '2-digit' 
                          })}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 text-slate-700 dark:text-slate-300">
                  <MapPin size={24} className="text-purple-500 shrink-0" />
                  <div>
                    <p className="font-bold">Địa điểm</p>
                    <p className="text-sm text-slate-500 mt-1">{event.location || 'Chưa cập nhật'}</p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3 text-slate-700 dark:text-slate-300">
                  <Users size={24} className="text-purple-500 shrink-0" />
                  <div className="w-full">
                    <p className="font-bold mb-2">Số lượng tham gia</p>
                    {event.maxParticipants ? (
                      <div>
                        <div className="flex justify-between text-sm text-slate-500 mb-1">
                          <span>{event.currentParticipants || 0} đã đăng ký</span>
                          <span>Tối đa {event.maxParticipants}</span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-1000 ${
                              isFull ? 'bg-red-500' : 'bg-purple-500'
                            }`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500 mt-1">Sự kiện không giới hạn số lượng</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="mb-10">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                <Info size={24} className="text-purple-500" /> Về sự kiện này
              </h2>
              <div className="prose dark:prose-invert max-w-none text-slate-600 dark:text-slate-400 whitespace-pre-wrap leading-relaxed">
                {event.description || 'Chưa có thông tin chi tiết.'}
              </div>
            </div>

            {/* Registration CTA */}
            <div className="pt-8 border-t border-slate-100 dark:border-zinc-800 flex flex-col items-center">
              {isCompleted ? (
                <div className="w-full text-center p-4 bg-slate-100 dark:bg-zinc-800 rounded-xl text-slate-500 font-bold">
                  Sự kiện đã kết thúc hoặc bị hủy
                </div>
              ) : isRegistered ? (
                <div className="w-full text-center p-4 bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400 border border-green-200 dark:border-green-500/20 rounded-xl font-bold flex items-center justify-center gap-2">
                  <CheckCircle size={20} /> Bạn đã đăng ký tham gia sự kiện này!
                </div>
              ) : isFull ? (
                <div className="w-full text-center p-4 bg-red-50 dark:bg-red-500/10 text-red-500 border border-red-200 dark:border-red-500/20 rounded-xl font-bold">
                  Rất tiếc, sự kiện đã đủ số lượng người tham gia!
                </div>
              ) : (
                <button
                  onClick={handleRegister}
                  disabled={isRegistering}
                  className="w-full md:w-auto min-w-[250px] px-8 py-4 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white rounded-xl font-black shadow-lg shadow-purple-500/30 transform hover:-translate-y-1 transition-all flex items-center justify-center gap-2"
                >
                  {isRegistering ? <Loader2 className="animate-spin" size={20} /> : 'Đăng ký tham gia ngay'}
                </button>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
