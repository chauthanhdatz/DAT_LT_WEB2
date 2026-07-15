import React, { useState, useEffect } from 'react';
import { donationAPI } from '../../services/api';
import { Heart, Search, Loader2, User, Phone, MapPin, MessageSquare, CreditCard, Gift, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminDonationManagement() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('ALL');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await donationAPI.getAll({ page: 0, size: 200 });
      setDonations(res.data.data.content || []);
    } catch (error) {
      toast.error('Lỗi khi tải danh sách quyên góp!');
    } finally {
      setLoading(false);
    }
  };

  const filteredDonations = donations.filter(donation => {
    const matchesSearch = 
      (donation.user?.fullName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (donation.user?.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (donation.transactionId || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'ALL' || donation.donationType === filterType;

    return matchesSearch && matchesType;
  });

  const totalAmount = donations
    .filter(d => d.donationType === 'MONEY' && d.status === 'COMPLETED')
    .reduce((sum, d) => sum + (d.amount || 0), 0);

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-3">
            <Heart className="text-rose-500" size={32} /> Quản lý Quyên Góp
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Theo dõi và quản lý các nguồn lực hỗ trợ từ cộng đồng.</p>
        </div>
        <div className="bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 px-6 py-3 rounded-xl font-bold border border-rose-200 dark:border-rose-500/20 shadow-sm flex items-center gap-2">
           Tổng tiền: <span className="text-2xl">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalAmount)}</span>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-100 dark:border-zinc-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-zinc-800 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Tìm theo người quyên góp, email, mã giao dịch..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg outline-none focus:border-rose-500 dark:text-white transition-colors"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
            {['ALL', 'MONEY', 'FOOD', 'MEDICINE', 'SUPPLIES'].map(type => (
              <button 
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-4 py-2 font-bold rounded-lg text-sm transition-colors whitespace-nowrap ${
                  filterType === type 
                    ? 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400' 
                    : 'bg-slate-50 dark:bg-zinc-950 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800'
                }`}
              >
                {type === 'ALL' ? 'Tất cả' : 
                 type === 'MONEY' ? 'Tiền mặt' : 
                 type === 'FOOD' ? 'Thức ăn' : 
                 type === 'MEDICINE' ? 'Thuốc' : 'Vật dụng'}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="animate-spin text-rose-500" size={40} />
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-zinc-950/50">
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Nhà Hảo Tâm</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Quyên góp</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Chi tiết / Lời nhắn</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Thời gian</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {filteredDonations.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-10 text-center text-slate-500">Không tìm thấy dữ liệu quyên góp.</td>
                  </tr>
                ) : (
                  filteredDonations.map((donation) => (
                    <tr key={donation.id} className="hover:bg-slate-50 dark:hover:bg-zinc-950/50 transition-colors">
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800">
                        <p className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                          <User size={14} className="text-slate-400"/> {donation.user?.fullName || 'N/A'}
                        </p>
                        <p className="text-sm text-slate-500 flex items-center gap-2 mt-1">
                          {donation.user?.email || 'N/A'}
                        </p>
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800">
                        {donation.donationType === 'MONEY' ? (
                          <div className="font-black text-green-600 dark:text-green-400 flex items-center gap-1.5">
                            <CreditCard size={16} />
                            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(donation.amount || 0)}
                          </div>
                        ) : (
                          <div className="font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                            <Gift size={16} /> 
                            {donation.donationType === 'FOOD' ? 'Thức ăn' : 
                             donation.donationType === 'MEDICINE' ? 'Thuốc' : 'Vật dụng'}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800 text-sm text-slate-600 dark:text-slate-300 max-w-xs">
                        {donation.itemDescription && (
                          <div className="font-semibold mb-1">Món quà: {donation.itemDescription}</div>
                        )}
                        {donation.message && (
                          <div className="flex items-start gap-1 text-slate-500 italic">
                            <MessageSquare size={12} className="shrink-0 mt-1" />
                            <span className="line-clamp-2">{donation.message}</span>
                          </div>
                        )}
                        {donation.transactionId && (
                          <div className="text-xs text-slate-400 mt-1 font-mono">Mã GD: {donation.transactionId}</div>
                        )}
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800 text-slate-600 dark:text-slate-300 text-sm">
                        <div className="flex items-center gap-1.5">
                          <Clock size={14} className="text-slate-400" />
                          {new Date(donation.createdAt).toLocaleString('vi-VN')}
                        </div>
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          donation.status === 'COMPLETED' ? 'bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400' :
                          donation.status === 'CANCELLED' ? 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400' :
                          'bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400'
                        }`}>
                          {donation.status === 'COMPLETED' ? 'Hoàn thành' : 
                           donation.status === 'CANCELLED' ? 'Đã hủy' : 'Chờ xử lý'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
