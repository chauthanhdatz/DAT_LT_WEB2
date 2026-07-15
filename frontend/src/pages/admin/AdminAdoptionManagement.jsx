import React, { useState, useEffect } from 'react';
import { adoptionAPI } from '../../services/api';
import { Heart, Search, CheckCircle, XCircle, Trash2, Loader2, User, Phone, MapPin, MessageSquare, Eye, Printer } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminAdoptionManagement() {
  const [adoptions, setAdoptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Reject Modal State
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [currentAdoption, setCurrentAdoption] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [processing, setProcessing] = useState(false);

  // Detail Modal State
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [detailAdoption, setDetailAdoption] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await adoptionAPI.getAll({ page: 0, size: 100 });
      setAdoptions(res.data.data.content || []);
    } catch (error) {
      toast.error('Lỗi khi tải danh sách nhận nuôi!');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn duyệt đơn nhận nuôi này? Thú cưng sẽ được chuyển trạng thái "Đã nhận nuôi".')) {
      try {
        await adoptionAPI.approve(id);
        toast.success('Đã duyệt đơn thành công!');
        fetchData();
      } catch (error) {
        toast.error('Lỗi khi duyệt đơn!');
      }
    }
  };

  const openRejectModal = (adoption) => {
    setCurrentAdoption(adoption);
    setRejectReason('');
    setIsRejectModalOpen(true);
  };

  const openDetailModal = (adoption) => {
    setDetailAdoption(adoption);
    setIsDetailModalOpen(true);
  };

  const handleReject = async (e) => {
    e.preventDefault();
    if (!rejectReason.trim()) {
      toast.error('Vui lòng nhập lý do từ chối!');
      return;
    }
    setProcessing(true);
    try {
      await adoptionAPI.reject(currentAdoption.id, rejectReason);
      toast.success('Đã từ chối đơn!');
      setIsRejectModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error('Lỗi khi từ chối đơn!');
    } finally {
      setProcessing(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa đơn đăng ký này? Thao tác này không thể hoàn tác.')) {
      try {
        await adoptionAPI.delete(id);
        toast.success('Xóa đơn thành công!');
        fetchData();
      } catch (error) {
        toast.error('Lỗi khi xóa đơn!');
      }
    }
  };

  const filteredAdoptions = adoptions.filter(adoption => 
    (adoption.adopterFullName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (adoption.animal?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (adoption.adopterPhone || '').includes(searchTerm)
  );

  return (
    <div className="print:bg-white print:text-black">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 print:hidden">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-3">
            <Heart className="text-pink-500" size={32} /> Quản lý Nhận Nuôi
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Duyệt hoặc từ chối các đơn đăng ký nhận nuôi thú cưng.</p>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-100 dark:border-zinc-800 shadow-sm overflow-hidden print:hidden">
        <div className="p-4 border-b border-slate-100 dark:border-zinc-800 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Tìm theo người nhận, SĐT, tên thú cưng..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg outline-none focus:border-pink-500 dark:text-white transition-colors"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="animate-spin text-pink-500" size={40} />
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-zinc-950/50">
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Người đăng ký</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Thú cưng</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Lời nhắn</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Trạng thái</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {filteredAdoptions.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-10 text-center text-slate-500">Không tìm thấy đơn đăng ký nào.</td>
                  </tr>
                ) : (
                  filteredAdoptions.map((adoption) => (
                    <tr key={adoption.id} className="hover:bg-slate-50 dark:hover:bg-zinc-950/50 transition-colors">
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800">
                        <p className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                          <User size={14} className="text-slate-400"/> {adoption.adopterFullName || 'N/A'}
                        </p>
                        <p className="text-sm text-slate-500 flex items-center gap-2 mt-1">
                          <Phone size={14} className="text-slate-400"/> {adoption.adopterPhone || 'N/A'}
                        </p>
                        <p className="text-sm text-slate-500 flex items-center gap-2 mt-1">
                          <MapPin size={14} className="text-slate-400"/> {adoption.adopterAddress || 'N/A'}
                        </p>
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800 font-bold text-pink-600 dark:text-pink-400">
                        {adoption.animal?.name || 'Không xác định'}
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800 text-sm text-slate-600 dark:text-slate-300 max-w-xs">
                        <div className="flex items-start gap-2">
                          <MessageSquare size={14} className="text-slate-400 shrink-0 mt-0.5" />
                          <span className="line-clamp-3">{adoption.message || 'Không có lời nhắn'}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          adoption.status === 'APPROVED' ? 'bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400' :
                          adoption.status === 'REJECTED' ? 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400' :
                          'bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400'
                        }`}>
                          {adoption.status === 'APPROVED' ? 'Đã duyệt' : 
                           adoption.status === 'REJECTED' ? 'Từ chối' : 'Chờ xử lý'}
                        </span>
                        {adoption.status === 'REJECTED' && adoption.rejectReason && (
                          <p className="text-xs text-red-500 mt-2 max-w-xs line-clamp-2" title={adoption.rejectReason}>
                            Lý do: {adoption.rejectReason}
                          </p>
                        )}
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => openDetailModal(adoption)}
                            title="Xem chi tiết"
                            className="p-2 text-slate-400 hover:text-blue-500 bg-slate-100 dark:bg-zinc-800 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-colors"
                          >
                            <Eye size={16} />
                          </button>
                          {['PENDING', 'SUBMITTED', 'UNDER_REVIEW'].includes(adoption.status) && (
                            <>
                              <button 
                                onClick={() => handleApprove(adoption.id)}
                                title="Duyệt đơn"
                                className="p-2 text-slate-400 hover:text-green-500 bg-slate-100 dark:bg-zinc-800 hover:bg-green-50 dark:hover:bg-green-500/10 rounded-lg transition-colors"
                              >
                                <CheckCircle size={16} />
                              </button>
                              <button 
                                onClick={() => openRejectModal(adoption)}
                                title="Từ chối đơn"
                                className="p-2 text-slate-400 hover:text-orange-500 bg-slate-100 dark:bg-zinc-800 hover:bg-orange-50 dark:hover:bg-orange-500/10 rounded-lg transition-colors"
                              >
                                <XCircle size={16} />
                              </button>
                            </>
                          )}
                          <button 
                            onClick={() => handleDelete(adoption.id)}
                            title="Xóa đơn"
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

      {/* Reject Modal */}
      {isRejectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsRejectModalOpen(false)}></div>
          <div className="relative bg-white dark:bg-zinc-900 rounded-2xl w-full max-w-lg p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-4">Lý do từ chối đơn</h2>
            <form onSubmit={handleReject}>
              <textarea 
                required
                rows="4"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Nhập lý do từ chối để thông báo cho người dùng..."
                className="w-full px-4 py-3 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-red-500 dark:text-white transition-colors resize-none mb-6"
              ></textarea>
              <div className="flex justify-end gap-3">
                <button 
                  type="button" onClick={() => setIsRejectModalOpen(false)} disabled={processing}
                  className="px-5 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-zinc-800 transition-colors"
                >
                  Hủy
                </button>
                <button 
                  type="submit" disabled={processing}
                  className="flex items-center gap-2 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-red-500/30 transform hover:-translate-y-1 transition-all"
                >
                  {processing && <Loader2 className="animate-spin" size={18} />}
                  Xác nhận Từ Chối
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {isDetailModalOpen && detailAdoption && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsDetailModalOpen(false)}></div>
          <div className="relative bg-white dark:bg-zinc-900 rounded-2xl w-full max-w-3xl p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200 overflow-y-auto max-h-[90vh] custom-scrollbar">
            <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-6 border-b border-slate-100 dark:border-zinc-800 pb-4">Chi tiết Hồ sơ Nhận nuôi</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-3 text-lg">Thông tin người nhận</h3>
                <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  <p><span className="font-semibold w-24 inline-block">Họ tên:</span> {detailAdoption.adopterFullName || 'N/A'}</p>
                  <p><span className="font-semibold w-24 inline-block">CCCD:</span> {detailAdoption.adopterIdCard || 'N/A'}</p>
                  <p><span className="font-semibold w-24 inline-block">SĐT:</span> {detailAdoption.adopterPhone || 'N/A'}</p>
                  <p><span className="font-semibold w-24 inline-block">Email:</span> {detailAdoption.adopterEmail || 'N/A'}</p>
                  <p><span className="font-semibold w-24 inline-block">Địa chỉ:</span> {detailAdoption.adopterAddress || 'N/A'}</p>
                </div>
              </div>
              
              <div>
                <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-3 text-lg">Thông tin thú cưng</h3>
                <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  <p><span className="font-semibold w-24 inline-block">Tên bé:</span> <span className="font-bold text-pink-500">{detailAdoption.animal?.name || 'N/A'}</span></p>
                  <p><span className="font-semibold w-24 inline-block">Trạng thái đơn:</span> {
                    detailAdoption.status === 'APPROVED' ? 'Đã duyệt' : 
                    detailAdoption.status === 'REJECTED' ? 'Từ chối' : 'Chờ xử lý'
                  }</p>
                </div>
              </div>
            </div>

            <div className="space-y-6 mb-6">
              <div>
                <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-2">Điều kiện sống & Kinh nghiệm</h3>
                <div className="p-4 bg-slate-50 dark:bg-zinc-950 rounded-xl text-sm text-slate-600 dark:text-slate-400 whitespace-pre-wrap">
                  {detailAdoption.livingConditions || 'Không có thông tin'}
                </div>
              </div>
              
              <div>
                <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-2">Cam kết tài chính & Chăm sóc</h3>
                <div className="p-4 bg-slate-50 dark:bg-zinc-950 rounded-xl text-sm text-slate-600 dark:text-slate-400 whitespace-pre-wrap">
                  {detailAdoption.financialCommitment || 'Không có thông tin'}
                </div>
              </div>

              <div>
                <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-2">Lời nhắn gửi thêm</h3>
                <div className="p-4 bg-slate-50 dark:bg-zinc-950 rounded-xl text-sm text-slate-600 dark:text-slate-400 whitespace-pre-wrap">
                  {detailAdoption.message || 'Không có lời nhắn'}
                </div>
              </div>
            </div>

            <div className="mb-8">
              <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-3 border-b border-slate-100 dark:border-zinc-800 pb-2">Các điều khoản đã cam kết (Xác nhận)</h3>
              <div className="space-y-3 p-4 bg-slate-50 dark:bg-zinc-950 rounded-xl text-sm text-slate-600 dark:text-slate-400">
                <p className="flex items-start gap-2"><CheckCircle size={16} className="text-green-500 mt-0.5 shrink-0" /> Cam kết tiêm phòng và thăm khám thú y định kỳ.</p>
                <p className="flex items-start gap-2"><CheckCircle size={16} className="text-green-500 mt-0.5 shrink-0" /> Không bỏ rơi, bán hoặc cho tặng thú cưng mà không thông báo cho trạm.</p>
                <p className="flex items-start gap-2"><CheckCircle size={16} className="text-green-500 mt-0.5 shrink-0" /> Đồng ý cho nhân viên trạm thăm hỏi định kỳ trong 6 tháng đầu.</p>
                <p className="flex items-start gap-2"><CheckCircle size={16} className="text-green-500 mt-0.5 shrink-0" /> Cam kết chịu trách nhiệm pháp lý nếu vi phạm luật bảo vệ động vật.</p>
              </div>
            </div>

            <div className="mb-8">
              <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-3 border-b border-slate-100 dark:border-zinc-800 pb-2">Chữ ký xác nhận</h3>
              {detailAdoption.signatureData ? (
                <div className="bg-slate-50 dark:bg-zinc-950 rounded-xl p-4 flex justify-center border border-slate-200 dark:border-zinc-800">
                  <img src={detailAdoption.signatureData} alt="Chữ ký" className="max-h-40 object-contain filter dark:invert" />
                </div>
              ) : (
                <p className="text-slate-500 text-sm italic">Không có chữ ký</p>
              )}
            </div>

            <div className="flex justify-between items-center border-t border-slate-100 dark:border-zinc-800 pt-4 print:hidden">
              <button 
                type="button" onClick={() => window.print()}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-400 dark:hover:bg-blue-500/20 transition-colors"
              >
                <Printer size={18} /> In ra PDF
              </button>
              <div className="flex justify-end gap-3">
                <button 
                  type="button" onClick={() => setIsDetailModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl font-bold bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-zinc-800 dark:text-slate-300 dark:hover:bg-zinc-700 transition-colors"
                >
                  Đóng
                </button>
                {['PENDING', 'SUBMITTED', 'UNDER_REVIEW'].includes(detailAdoption.status) && (
                  <>
                    <button 
                      onClick={() => { setIsDetailModalOpen(false); openRejectModal(detailAdoption); }}
                      className="px-5 py-2.5 rounded-xl font-bold bg-orange-100 text-orange-600 hover:bg-orange-200 dark:bg-orange-500/20 dark:text-orange-400 dark:hover:bg-orange-500/30 transition-colors"
                    >
                      Từ chối
                    </button>
                    <button 
                      onClick={() => { setIsDetailModalOpen(false); handleApprove(detailAdoption.id); }}
                      className="px-5 py-2.5 rounded-xl font-bold bg-green-500 text-white hover:bg-green-600 shadow-lg shadow-green-500/30 transition-all"
                    >
                      Duyệt đơn này
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
