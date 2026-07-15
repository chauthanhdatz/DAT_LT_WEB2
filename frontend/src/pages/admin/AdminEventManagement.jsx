import React, { useState, useEffect } from 'react';
import { eventAPI } from '../../services/api';
import { BookOpen, Plus, Search, Edit2, Trash2, Loader2, Calendar, MapPin, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import EventModal from '../../components/EventModal';

export default function AdminEventManagement() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentEvent, setCurrentEvent] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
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

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa sự kiện này?')) {
      try {
        await eventAPI.delete(id);
        toast.success('Xóa thành công!');
        fetchData();
      } catch (error) {
        toast.error('Lỗi khi xóa!');
      }
    }
  };

  const handleSaveEvent = async (formData) => {
    try {
      if (currentEvent) {
        await eventAPI.update(currentEvent.id, formData);
        toast.success('Cập nhật thành công!');
      } else {
        await eventAPI.create(formData);
        toast.success('Thêm mới thành công!');
      }
      fetchData();
    } catch (error) {
      toast.error('Có lỗi xảy ra khi lưu!');
      throw error;
    }
  };

  const openCreateModal = () => {
    setCurrentEvent(null);
    setIsModalOpen(true);
  };

  const openEditModal = (event) => {
    setCurrentEvent(event);
    setIsModalOpen(true);
  };

  const filteredEvents = events.filter(event => 
    (event.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (event.location || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-3">
            <BookOpen className="text-blue-500" size={32} /> Quản lý sự kiện
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Tổ chức và quản lý các sự kiện tình nguyện, gây quỹ.</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-blue-500/30 transform hover:-translate-y-1 transition-all"
        >
          <Plus size={20} /> Tạo sự kiện
        </button>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-100 dark:border-zinc-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-zinc-800 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Tìm kiếm theo tên, địa điểm..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg outline-none focus:border-blue-500 dark:text-white transition-colors"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="animate-spin text-blue-500" size={40} />
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-zinc-950/50">
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Sự kiện</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Thời gian / Địa điểm</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Người tham gia</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Trạng thái</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-10 text-center text-slate-500">Không tìm thấy sự kiện nào.</td>
                  </tr>
                ) : (
                  filteredEvents.map((event) => (
                    <tr key={event.id} className="hover:bg-slate-50 dark:hover:bg-zinc-950/50 transition-colors">
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg bg-slate-200 dark:bg-zinc-800 overflow-hidden shrink-0">
                            {event.imageUrl ? (
                              <img src={event.imageUrl} alt={event.title} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-400"><BookOpen size={20} /></div>
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-slate-800 dark:text-white line-clamp-1">{event.title}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800 text-slate-600 dark:text-slate-300 text-sm">
                        <div className="flex items-center gap-1 mb-1">
                          <Calendar size={14} className="text-blue-400"/> 
                          {new Date(event.startDate).toLocaleDateString('vi-VN')} {event.endDate && `- ${new Date(event.endDate).toLocaleDateString('vi-VN')}`}
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin size={14} className="text-blue-400"/> 
                          {event.location || 'Chưa cập nhật'}
                        </div>
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800">
                        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-bold">
                          <Users size={16} className="text-slate-400" />
                          {event.currentParticipants || 0} / {event.maxParticipants || '∞'}
                        </div>
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          event.status === 'UPCOMING' ? 'bg-blue-100 text-blue-600 dark:bg-blue-500/20' :
                          event.status === 'ONGOING' ? 'bg-green-100 text-green-600 dark:bg-green-500/20' :
                          event.status === 'CANCELLED' ? 'bg-slate-100 text-slate-600 dark:bg-slate-500/20' :
                          'bg-orange-100 text-orange-600 dark:bg-orange-500/20'
                        }`}>
                          {event.status === 'UPCOMING' ? 'Sắp tới' : 
                           event.status === 'ONGOING' ? 'Đang diễn ra' : 
                           event.status === 'COMPLETED' ? 'Đã kết thúc' : 'Đã hủy'}
                        </span>
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => openEditModal(event)}
                            className="p-2 text-slate-400 hover:text-blue-500 bg-slate-100 dark:bg-zinc-800 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-colors"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            onClick={() => handleDelete(event.id)}
                            className="p-2 text-slate-400 hover:text-red-500 bg-slate-100 dark:bg-zinc-800 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <EventModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveEvent}
        event={currentEvent}
      />
    </div>
  );
}
