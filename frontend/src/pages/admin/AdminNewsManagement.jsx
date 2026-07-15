import React, { useState, useEffect } from 'react';
import { newsAPI } from '../../services/api';
import { FileText, Search, Plus, Edit2, Trash2, Loader2, CheckCircle, XCircle, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import NewsModal from '../../components/NewsModal';

export default function AdminNewsManagement() {
  const [newsList, setNewsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentNews, setCurrentNews] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await newsAPI.getAll({ page: 0, size: 100 });
      setNewsList(res.data.data.content || []);
    } catch (error) {
      toast.error('Lỗi khi tải danh sách tin tức!');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setCurrentNews(null);
    setIsModalOpen(true);
  };

  const openEditModal = (news) => {
    setCurrentNews(news);
    setIsModalOpen(true);
  };

  const handleSave = async (data) => {
    try {
      if (currentNews) {
        await newsAPI.update(currentNews.id, data);
        toast.success('Cập nhật tin tức thành công!');
      } else {
        await newsAPI.create(data);
        toast.success('Thêm tin tức thành công!');
      }
      fetchData();
    } catch (error) {
      toast.error('Có lỗi xảy ra khi lưu tin tức!');
      throw error;
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa tin này?')) {
      try {
        await newsAPI.delete(id);
        toast.success('Xóa tin tức thành công!');
        fetchData();
      } catch (error) {
        toast.error('Lỗi khi xóa!');
      }
    }
  };

  const togglePublish = async (news) => {
    try {
      await newsAPI.update(news.id, { ...news, published: !news.published });
      toast.success(news.published ? 'Đã gỡ bài viết xuống!' : 'Đã xuất bản bài viết!');
      fetchData();
    } catch (error) {
      toast.error('Lỗi cập nhật trạng thái xuất bản!');
    }
  };

  const filteredNews = newsList.filter(news => 
    (news.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (news.summary || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-3">
            <FileText className="text-blue-500" size={32} /> Quản lý Tin Tức
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Đăng tải, chỉnh sửa và quản lý các bài viết trên hệ thống.</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-500/30 transform hover:-translate-y-1 transition-all"
        >
          <Plus size={20} />
          Đăng bài viết mới
        </button>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-100 dark:border-zinc-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-zinc-800 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Tìm theo tiêu đề, tóm tắt..." 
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
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800 w-1/2">Bài viết</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Tác giả</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Trạng thái</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {filteredNews.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="py-10 text-center text-slate-500">Không tìm thấy bài viết nào.</td>
                  </tr>
                ) : (
                  filteredNews.map((news) => (
                    <tr key={news.id} className="hover:bg-slate-50 dark:hover:bg-zinc-950/50 transition-colors">
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800 flex gap-4 items-start">
                        <div className="w-24 h-16 rounded-lg bg-slate-200 dark:bg-zinc-800 shrink-0 overflow-hidden border border-slate-200 dark:border-zinc-700">
                          {news.imageUrl ? (
                            <img src={news.imageUrl} alt={news.title} className="w-full h-full object-cover" onError={(e) => { e.target.src = 'https://placehold.co/600x400/png?text=L%E1%BB%97i+%E1%BA%A2nh'; }}/>
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400">No Image</div>
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 dark:text-white line-clamp-1">{news.title}</p>
                          <p className="text-sm text-slate-500 mt-1 line-clamp-2">{news.summary}</p>
                        </div>
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800 font-medium text-slate-600 dark:text-slate-300">
                        {news.author?.fullName || news.author?.username || 'Hệ thống'}
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800">
                        <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold w-max ${
                          news.published ? 'bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400' : 'bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-slate-400'
                        }`}>
                          {news.published ? <Eye size={14} /> : <EyeOff size={14} />}
                          {news.published ? 'Đã xuất bản' : 'Bản nháp'}
                        </span>
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => togglePublish(news)}
                            title={news.published ? "Gỡ bài" : "Xuất bản"}
                            className="p-2 text-slate-400 hover:text-green-500 bg-slate-100 dark:bg-zinc-800 hover:bg-green-50 dark:hover:bg-green-500/10 rounded-lg transition-colors"
                          >
                            {news.published ? <XCircle size={16} /> : <CheckCircle size={16} />}
                          </button>
                          <button 
                            onClick={() => openEditModal(news)}
                            title="Sửa"
                            className="p-2 text-slate-400 hover:text-blue-500 bg-slate-100 dark:bg-zinc-800 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-colors"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            onClick={() => handleDelete(news.id)}
                            title="Xóa"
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

      <NewsModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        news={currentNews}
        onSave={handleSave}
      />
    </div>
  );
}
