import React, { useState, useEffect } from 'react';
import { donationAPI, configAPI } from '../../../services/api';
import { Heart, CreditCard, DollarSign, Loader2, Gift, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Donate() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ donationType: 'MONEY', amount: '', message: '', itemDescription: '' });
  const [loading, setLoading] = useState(false);
  const [recentDonations, setRecentDonations] = useState([]);
  const [bankInfo, setBankInfo] = useState({ name: 'Đang tải...', account: 'Đang tải...', owner: 'Đang tải...' });

  useEffect(() => {
    fetchRecentDonations();
    fetchBankInfo();
  }, []);

  const fetchBankInfo = async () => {
    try {
      const res = await configAPI.getAll();
      const configs = res.data.data;
      
      let name = '', account = '', owner = '';
      configs.forEach(c => {
        if (c.configKey === 'BANK_NAME') name = c.configValue;
        if (c.configKey === 'BANK_ACCOUNT') account = c.configValue;
        if (c.configKey === 'BANK_OWNER') owner = c.configValue;
      });
      setBankInfo({ name, account, owner });
    } catch (error) {
      console.error("Lỗi khi tải thông tin ngân hàng", error);
    }
  };

  const fetchRecentDonations = async () => {
    try {
      const res = await donationAPI.getAll({ page: 0, size: 5 });
      setRecentDonations(res.data.data.content || []);
    } catch (error) {
      console.error("Lỗi khi tải lịch sử quyên góp", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Vui lòng đăng nhập để đóng góp!');
      navigate('/login');
      return;
    }
    setLoading(true);
    try {
      // Simulate form submission to backend
      const payload = {
        ...form,
        paymentMethod: form.donationType === 'MONEY' ? 'BANK_TRANSFER' : 'IN_KIND',
        status: 'PENDING'
      };
      await donationAPI.create(payload);
      toast.success('Cảm ơn bạn đã quyên góp! Chúng tôi sẽ liên hệ sớm.');
      setForm({ donationType: 'MONEY', amount: '', message: '', itemDescription: '' });
      fetchRecentDonations();
    } catch (err) {
      toast.error('Có lỗi xảy ra. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-24 pb-20 px-4 min-h-screen bg-slate-50 dark:bg-zinc-950 transition-colors">
      <div className="container mx-auto max-w-6xl">
        
        <div className="text-center max-w-3xl mx-auto mb-12 animate-fadeInUp">
          <div className="mx-auto w-16 h-16 bg-blue-100 dark:bg-blue-500/20 rounded-full flex items-center justify-center mb-4">
            <Heart size={32} className="text-blue-500" fill="currentColor" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-slate-800 dark:text-white mb-4">
            Chung tay đóng góp
          </h1>
          <p className="text-lg text-slate-500 dark:text-slate-400">
            Sự hỗ trợ của bạn giúp chúng tôi cứu sống hàng ngàn sinh mệnh. Dù là vật chất hay hiện vật, mỗi đóng góp đều đáng trân trọng.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Form */}
          <div className="lg:col-span-2 bg-white dark:bg-zinc-900 rounded-3xl p-8 shadow-sm border border-slate-100 dark:border-zinc-800 animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-6">Thông tin quyên góp</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              
              <div className="grid grid-cols-2 gap-4">
                <div 
                  className={`border-2 rounded-2xl p-4 cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${form.donationType === 'MONEY' ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/10' : 'border-slate-200 dark:border-zinc-800 hover:border-blue-300'}`}
                  onClick={() => setForm({...form, donationType: 'MONEY'})}
                >
                  <DollarSign size={32} className={form.donationType === 'MONEY' ? 'text-blue-500' : 'text-slate-400'} />
                  <span className={`font-bold ${form.donationType === 'MONEY' ? 'text-blue-700 dark:text-blue-400' : 'text-slate-500'}`}>Hiện kim</span>
                </div>
                <div 
                  className={`border-2 rounded-2xl p-4 cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${form.donationType === 'SUPPLIES' ? 'border-orange-500 bg-orange-50 dark:bg-orange-500/10' : 'border-slate-200 dark:border-zinc-800 hover:border-orange-300'}`}
                  onClick={() => setForm({...form, donationType: 'SUPPLIES'})}
                >
                  <Gift size={32} className={form.donationType === 'SUPPLIES' ? 'text-orange-500' : 'text-slate-400'} />
                  <span className={`font-bold ${form.donationType === 'SUPPLIES' ? 'text-orange-700 dark:text-orange-400' : 'text-slate-500'}`}>Hiện vật</span>
                </div>
              </div>

              {form.donationType === 'MONEY' ? (
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Số tiền (VNĐ)</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 font-bold">đ</div>
                    <input type="number" className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-blue-500 dark:text-white" placeholder="500000" value={form.amount} onChange={(e) => setForm({...form, amount: e.target.value})} required />
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Mô tả hiện vật</label>
                  <textarea className="w-full p-4 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-orange-500 dark:text-white min-h-[100px]" placeholder="VD: 5kg thức ăn hạt, chăn mền, thuốc thú y..." value={form.itemDescription} onChange={(e) => setForm({...form, itemDescription: e.target.value})} required />
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Lời nhắn (Tùy chọn)</label>
                <textarea className="w-full p-4 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-blue-500 dark:text-white" rows="3" placeholder="Gửi lời chúc đến các bé..." value={form.message} onChange={(e) => setForm({...form, message: e.target.value})} />
              </div>

              <button type="submit" disabled={loading} className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white rounded-xl font-bold text-lg shadow-lg shadow-blue-500/30 transform hover:-translate-y-1 transition-all flex justify-center items-center gap-2">
                {loading ? <Loader2 size={24} className="animate-spin" /> : <><Heart size={20} /> Gửi đóng góp</>}
              </button>
            </form>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-3xl p-8 text-white shadow-lg animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
              <CreditCard size={32} className="mb-4 opacity-80" />
              <h3 className="text-xl font-bold mb-2">Chuyển khoản trực tiếp</h3>
              <p className="text-green-100 text-sm mb-6">Bạn có thể chuyển khoản trực tiếp qua ngân hàng để ủng hộ trạm.</p>
              
              <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 space-y-3">
                <div>
                  <p className="text-xs text-green-200 uppercase font-bold tracking-wider">Ngân hàng</p>
                  <p className="font-bold text-lg">{bankInfo.name}</p>
                </div>
                <div>
                  <p className="text-xs text-green-200 uppercase font-bold tracking-wider">Số tài khoản</p>
                  <p className="font-bold text-xl tracking-wider">{bankInfo.account}</p>
                </div>
                <div>
                  <p className="text-xs text-green-200 uppercase font-bold tracking-wider">Chủ tài khoản</p>
                  <p className="font-bold">{bankInfo.owner}</p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-zinc-800 animate-fadeInUp" style={{ animationDelay: '0.3s' }}>
              <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                <Heart size={18} className="text-red-500" /> Vừa ủng hộ
              </h3>
              <div className="space-y-4">
                {recentDonations.length > 0 ? recentDonations.map((d, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-zinc-800 flex items-center justify-center shrink-0">
                      <User size={18} className="text-slate-400" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{d.user?.fullName || d.user?.username || 'Nhà hảo tâm'}</p>
                      <p className="text-xs text-slate-500 line-clamp-1">{d.message || 'Ủng hộ quỹ cứu hộ'}</p>
                    </div>
                  </div>
                )) : (
                  <p className="text-sm text-slate-500">Chưa có dữ liệu.</p>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
