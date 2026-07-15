import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { userAPI, adoptionAPI } from '../../../services/api';
import toast from 'react-hot-toast';
import { Loader2, Edit2, Save, X, MapPin, Phone, Mail, User as UserIcon, Calendar, CheckCircle2, Clock, AlertCircle, FileText, Download } from 'lucide-react';

export default function Profile() {
  const { user, login, logout } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [myAdoptions, setMyAdoptions] = useState([]);
  const [loadingAdoptions, setLoadingAdoptions] = useState(true);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    address: ''
  });

  useEffect(() => {
    fetchProfile();
    fetchMyAdoptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (user && !isEditing) {
      setFormData({
        fullName: user.fullName || '',
        phone: user.phone || '',
        address: user.address || ''
      });
    }
  }, [user, isEditing]);

  if (!user) { navigate('/login'); return null; }

  const roleName = typeof user.role === 'object' ? user.role?.name : user.role;

  const fetchProfile = async () => {
    try {
      const res = await userAPI.getProfile();
      const latestUser = res.data.data;
      setFormData({
        fullName: latestUser.fullName || '',
        phone: latestUser.phone || '',
        address: latestUser.address || ''
      });
      // Update auth context
      login(latestUser, localStorage.getItem('token'));
    } catch (err) {
      console.log('Could not fetch latest profile');
    }
  };

  const fetchMyAdoptions = async () => {
    try {
      setLoadingAdoptions(true);
      const res = await adoptionAPI.getMy();
      setMyAdoptions(res.data.data || []);
    } catch (err) {
      console.log('Error fetching adoptions');
    } finally {
      setLoadingAdoptions(false);
    }
  };

  const handleLogout = () => { logout(); navigate('/'); };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await userAPI.update(user.id, formData);
      toast.success('Cập nhật hồ sơ thành công!');
      setIsEditing(false);
      login(res.data.data, localStorage.getItem('token'));
    } catch (error) {
      toast.error('Lỗi khi cập nhật hồ sơ!');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pt-24 pb-20 px-4 min-h-screen bg-slate-50 dark:bg-zinc-950 transition-colors">
      <div className="container max-w-2xl mx-auto space-y-6">
        <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-sm border border-slate-100 dark:border-zinc-800 flex flex-col items-center animate-fadeInUp relative overflow-hidden transition-colors">
          <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-orange-400 to-pink-500"></div>
          
          <div className="w-24 h-24 rounded-full bg-white dark:bg-zinc-800 flex items-center justify-center text-4xl font-black text-orange-500 shadow-md border-4 border-white dark:border-zinc-900 z-10 mt-16 mb-4 overflow-hidden">
            {user.avatarUrl ? (
               <img src={user.avatarUrl} alt="avatar" className="w-full h-full object-cover" />
            ) : (
               user.fullName?.[0] || user.username?.[0] || '?'
            )}
          </div>
          
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white mb-2 z-10">{user.fullName || user.username}</h1>
          {(() => {
            let badgeStyle = 'bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400';
            let roleLabel = '👤 Người dùng';
            
            if (roleName === 'SUPER_ADMIN') {
              badgeStyle = 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400';
              roleLabel = '⚙️ Quản trị viên';
            } else if (roleName === 'SHELTER_OWNER') {
              badgeStyle = 'bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400';
              roleLabel = '👑 Chủ trạm';
            } else if (roleName === 'SHELTER_STAFF') {
              badgeStyle = 'bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400';
              roleLabel = '🛡️ Nhân viên cứu hộ';
            } else if (roleName === 'VOLUNTEER') {
              badgeStyle = 'bg-purple-100 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400';
              roleLabel = '🤝 Tình nguyện viên';
            } else if (roleName === 'ADOPTER') {
              badgeStyle = 'bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400';
              roleLabel = '🏡 Người nhận nuôi';
            }

            return (
              <span className={`px-4 py-1.5 rounded-full text-xs font-bold z-10 mb-8 shadow-sm ${badgeStyle}`}>
                {roleLabel}
              </span>
            );
          })()}
          
          <div className="w-full px-6 md:px-12 pb-10 space-y-5 z-10">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-black text-slate-800 dark:text-white">Thông tin cá nhân</h2>
              {!isEditing ? (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 text-sm font-bold text-orange-500 hover:text-orange-600 bg-orange-50 dark:bg-orange-500/10 px-4 py-2 rounded-xl transition-colors"
                >
                  <Edit2 size={16} /> Chỉnh sửa
                </button>
              ) : (
                <div className="flex gap-2">
                  <button 
                    onClick={() => setIsEditing(false)}
                    disabled={saving}
                    className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-800 px-4 py-2 rounded-xl transition-colors"
                  >
                    <X size={16} /> Hủy
                  </button>
                  <button 
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 px-4 py-2 rounded-xl transition-colors shadow-lg shadow-orange-500/30"
                  >
                    {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                    Lưu
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {/* Username (Read Only) */}
              <div className="p-4 bg-slate-50 dark:bg-zinc-950 rounded-2xl border border-transparent dark:border-zinc-800">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Tên đăng nhập (Username)</label>
                <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300 font-medium">
                  <UserIcon size={18} className="text-slate-400" /> {user.username}
                </div>
              </div>

              {/* Email (Read Only) */}
              <div className="p-4 bg-slate-50 dark:bg-zinc-950 rounded-2xl border border-transparent dark:border-zinc-800">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Email</label>
                <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300 font-medium">
                  <Mail size={18} className="text-slate-400" /> {user.email}
                </div>
              </div>

              {/* Full Name */}
              <div className={`p-4 rounded-2xl border transition-colors ${isEditing ? 'bg-white dark:bg-zinc-900 border-orange-200 dark:border-orange-500/30 shadow-sm' : 'bg-slate-50 dark:bg-zinc-950 border-transparent dark:border-zinc-800'}`}>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Họ và Tên</label>
                {isEditing ? (
                  <input 
                    type="text" 
                    value={formData.fullName} 
                    onChange={e => setFormData({...formData, fullName: e.target.value})}
                    className="w-full bg-transparent outline-none text-slate-800 dark:text-white font-medium border-b border-orange-200 dark:border-orange-500/50 pb-1 focus:border-orange-500 transition-colors"
                    placeholder="Nhập họ và tên..."
                  />
                ) : (
                  <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300 font-medium">
                    <UserIcon size={18} className="text-slate-400" /> {formData.fullName || <span className="text-slate-400 italic">Chưa cập nhật</span>}
                  </div>
                )}
              </div>

              {/* Phone */}
              <div className={`p-4 rounded-2xl border transition-colors ${isEditing ? 'bg-white dark:bg-zinc-900 border-orange-200 dark:border-orange-500/30 shadow-sm' : 'bg-slate-50 dark:bg-zinc-950 border-transparent dark:border-zinc-800'}`}>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Số điện thoại</label>
                {isEditing ? (
                  <input 
                    type="tel" 
                    value={formData.phone} 
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                    className="w-full bg-transparent outline-none text-slate-800 dark:text-white font-medium border-b border-orange-200 dark:border-orange-500/50 pb-1 focus:border-orange-500 transition-colors"
                    placeholder="Nhập số điện thoại..."
                  />
                ) : (
                  <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300 font-medium">
                    <Phone size={18} className="text-slate-400" /> {formData.phone || <span className="text-slate-400 italic">Chưa cập nhật</span>}
                  </div>
                )}
              </div>

              {/* Address */}
              <div className={`p-4 rounded-2xl border transition-colors ${isEditing ? 'bg-white dark:bg-zinc-900 border-orange-200 dark:border-orange-500/30 shadow-sm' : 'bg-slate-50 dark:bg-zinc-950 border-transparent dark:border-zinc-800'}`}>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Địa chỉ</label>
                {isEditing ? (
                  <textarea 
                    value={formData.address} 
                    onChange={e => setFormData({...formData, address: e.target.value})}
                    className="w-full bg-transparent outline-none text-slate-800 dark:text-white font-medium border-b border-orange-200 dark:border-orange-500/50 pb-1 focus:border-orange-500 transition-colors resize-none"
                    placeholder="Nhập địa chỉ của bạn..."
                    rows="2"
                  />
                ) : (
                  <div className="flex items-start gap-3 text-slate-700 dark:text-slate-300 font-medium">
                    <MapPin size={18} className="text-slate-400 mt-0.5 shrink-0" /> {formData.address || <span className="text-slate-400 italic">Chưa cập nhật</span>}
                  </div>
                )}
              </div>
            </div>
            
            <div className="pt-6 mt-6 border-t border-slate-100 dark:border-zinc-800">
              <button 
                className="w-full py-4 rounded-xl bg-red-50 dark:bg-red-500/10 text-red-500 font-bold hover:bg-red-500 hover:text-white transition-colors flex items-center justify-center gap-2" 
                onClick={handleLogout}
              >
                🚪 Đăng xuất
              </button>
            </div>
          </div>
        </div>

        {/* Adoption History Section */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-sm border border-slate-100 dark:border-zinc-800 p-6 md:p-8 animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
          <h2 className="text-xl font-black text-slate-800 dark:text-white mb-6 flex items-center gap-2">
            <Calendar className="text-green-500" />
            Lịch sử nhận nuôi
          </h2>
          
          {loadingAdoptions ? (
            <div className="flex justify-center items-center py-10">
              <Loader2 className="animate-spin text-green-500" size={32} />
            </div>
          ) : myAdoptions.length === 0 ? (
            <div className="text-center py-10 bg-slate-50 dark:bg-zinc-950 rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800">
              <p className="text-slate-500 dark:text-slate-400">Bạn chưa gửi yêu cầu nhận nuôi nào.</p>
              <Link to="/animals" className="inline-block mt-4 text-green-600 dark:text-green-500 font-bold hover:underline">
                Tìm thú cưng ngay
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {myAdoptions.map(adoption => (
                <div key={adoption.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-800 flex flex-col md:flex-row gap-4 justify-between transition-colors hover:border-green-200 dark:hover:border-green-500/30">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
                      <img 
                        src={(adoption.animal.images && adoption.animal.images[0]?.imageUrl) || 'https://placehold.co/100x100?text=Pet'} 
                        alt={adoption.animal.name} 
                        className="w-full h-full object-cover" 
                      />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 dark:text-white text-lg">
                        <Link to={`/animals/${adoption.animal.id}`} className="hover:text-green-500 transition-colors">
                          {adoption.animal.name}
                        </Link>
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Ngày gửi: {new Date(adoption.createdAt).toLocaleDateString('vi-VN')}</p>
                      
                      {adoption.status === 'REJECTED' && adoption.rejectReason && (
                        <p className="text-sm text-red-500 mt-1 italic">Lý do từ chối: {adoption.rejectReason}</p>
                      )}
                      
                      {adoption.status === 'APPROVED' && adoption.appointmentDate && (
                        <p className="text-sm text-green-600 mt-1 font-medium">Hẹn gặp ngày: {new Date(adoption.appointmentDate).toLocaleDateString('vi-VN')} {new Date(adoption.appointmentDate).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center md:items-start justify-end md:justify-center flex-col shrink-0">
                    <span className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-sm ${
                      adoption.status === 'APPROVED' ? 'bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400' :
                      adoption.status === 'REJECTED' ? 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400' :
                      adoption.status === 'COMPLETED' ? 'bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400' :
                      'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400'
                    }`}>
                      {adoption.status === 'PENDING' && <Clock size={14} />}
                      {adoption.status === 'APPROVED' && <CheckCircle2 size={14} />}
                      {adoption.status === 'REJECTED' && <AlertCircle size={14} />}
                      {adoption.status === 'COMPLETED' && <CheckCircle2 size={14} />}
                      
                      {adoption.status === 'PENDING' ? 'Chờ duyệt' :
                       adoption.status === 'APPROVED' ? 'Đã được duyệt' :
                       adoption.status === 'REJECTED' ? 'Đã từ chối' :
                       adoption.status === 'COMPLETED' ? 'Nhận nuôi thành công' : 
                       adoption.status === 'SUBMITTED' ? 'Đã nộp đơn' : adoption.status}
                    </span>
                    
                    {adoption.contractUrl && (
                      <a 
                        href={adoption.contractUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="mt-3 text-xs font-bold flex items-center gap-1.5 text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
                      >
                        <FileText size={14} /> Tải Hợp Đồng
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
