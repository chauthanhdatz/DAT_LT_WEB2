import React, { useState, useEffect } from 'react';
import { userAPI } from '../../services/api';
import { Users, Search, Loader2, Mail, Phone, MapPin, ShieldAlert, Shield, ShieldCheck, Trash2, Edit2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminUserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('ALL');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await userAPI.getAll({ page: 0, size: 200 });
      setUsers(res.data.data.content || []);
    } catch (error) {
      toast.error('Lỗi khi tải danh sách người dùng!');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa tài khoản này? Mọi dữ liệu liên quan có thể bị mất.')) {
      try {
        await userAPI.delete(id);
        toast.success('Xóa tài khoản thành công!');
        fetchData();
      } catch (error) {
        toast.error('Lỗi khi xóa tài khoản!');
      }
    }
  };

  const toggleActive = async (user) => {
    if (window.confirm(`Bạn muốn ${user.active ? 'khóa' : 'mở khóa'} tài khoản này?`)) {
      try {
        await userAPI.update(user.id, { ...user, active: !user.active });
        toast.success(`Đã ${user.active ? 'khóa' : 'mở khóa'} tài khoản!`);
        fetchData();
      } catch (error) {
        toast.error('Lỗi cập nhật trạng thái!');
      }
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      (user.fullName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.username || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = filterRole === 'ALL' || user.role?.name === filterRole;

    return matchesSearch && matchesRole;
  });

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-3">
            <Users className="text-indigo-500" size={32} /> Quản lý Người Dùng
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Theo dõi và phân quyền tài khoản trong hệ thống PawFund.</p>
        </div>
        <div className="bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-6 py-3 rounded-xl font-bold border border-indigo-200 dark:border-indigo-500/20 shadow-sm">
           Tổng tài khoản: <span className="text-2xl">{users.length}</span>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-100 dark:border-zinc-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-zinc-800 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Tìm theo tên, email, tên đăng nhập..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg outline-none focus:border-indigo-500 dark:text-white transition-colors"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
            {['ALL', 'USER', 'ADMIN', 'EMPLOYEE', 'VOLUNTEER'].map(role => (
              <button 
                key={role}
                onClick={() => setFilterRole(role)}
                className={`px-4 py-2 font-bold rounded-lg text-sm transition-colors whitespace-nowrap ${
                  filterRole === role 
                    ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400' 
                    : 'bg-slate-50 dark:bg-zinc-950 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800'
                }`}
              >
                {role === 'ALL' ? 'Tất cả' : 
                 role === 'USER' ? 'Người dùng' : 
                 role === 'ADMIN' ? 'Quản trị' : 
                 role === 'EMPLOYEE' ? 'Nhân viên' : 'Tình nguyện viên'}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="animate-spin text-indigo-500" size={40} />
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-zinc-950/50">
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Tài khoản</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Liên hệ</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Vai trò</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Trạng thái</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-10 text-center text-slate-500">Không tìm thấy người dùng.</td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u.id} className={`hover:bg-slate-50 dark:hover:bg-zinc-950/50 transition-colors ${!u.active ? 'opacity-60' : ''}`}>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-lg shrink-0">
                          {u.fullName ? u.fullName.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 dark:text-white leading-tight">
                            {u.fullName || 'Chưa cập nhật'}
                          </p>
                          <p className="text-xs text-slate-500 mt-1 font-mono">@{u.username}</p>
                        </div>
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800">
                        <div className="space-y-1">
                          <p className="text-sm text-slate-600 dark:text-slate-300 flex items-center gap-2">
                            <Mail size={14} className="text-slate-400"/> {u.email}
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-300 flex items-center gap-2">
                            <Phone size={14} className="text-slate-400"/> {u.phone || 'Trống'}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800">
                        {u.role?.name === 'ADMIN' ? (
                           <span className="flex items-center gap-1.5 text-purple-600 dark:text-purple-400 font-bold bg-purple-50 dark:bg-purple-500/10 px-3 py-1 rounded-full w-max text-xs">
                             <ShieldAlert size={14} /> Quản trị viên
                           </span>
                        ) : u.role?.name === 'EMPLOYEE' ? (
                           <span className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-bold bg-blue-50 dark:bg-blue-500/10 px-3 py-1 rounded-full w-max text-xs">
                             <ShieldCheck size={14} /> Nhân viên
                           </span>
                        ) : u.role?.name === 'VOLUNTEER' ? (
                           <span className="flex items-center gap-1.5 text-green-600 dark:text-green-400 font-bold bg-green-50 dark:bg-green-500/10 px-3 py-1 rounded-full w-max text-xs">
                             <Shield size={14} /> Tình nguyện viên
                           </span>
                        ) : (
                           <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 font-bold bg-slate-100 dark:bg-zinc-800 px-3 py-1 rounded-full w-max text-xs">
                             <Users size={14} /> Người dùng
                           </span>
                        )}
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          u.active ? 'bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400' :
                          'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400'
                        }`}>
                          {u.active ? 'Hoạt động' : 'Bị khóa'}
                        </span>
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => toggleActive(u)}
                            title={u.active ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
                            className={`p-2 rounded-lg transition-colors ${
                              u.active 
                                ? 'text-orange-500 bg-orange-50 dark:bg-orange-500/10 hover:bg-orange-100 dark:hover:bg-orange-500/20' 
                                : 'text-green-500 bg-green-50 dark:bg-green-500/10 hover:bg-green-100 dark:hover:bg-green-500/20'
                            }`}
                          >
                            <ShieldAlert size={16} />
                          </button>
                          {u.role?.name !== 'ADMIN' && (
                            <button 
                              onClick={() => handleDelete(u.id)}
                              title="Xóa tài khoản"
                              className="p-2 text-red-500 bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 rounded-lg transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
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
    </div>
  );
}
