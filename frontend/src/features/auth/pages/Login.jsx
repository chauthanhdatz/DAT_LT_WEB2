import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { authAPI } from '../../../services/api';
import { PawPrint, Mail, Lock, Loader2, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.login(form);
      const data = res.data.data;
      login(
        {
          id: data.id,
          username: data.username,
          email: data.email,
          fullName: data.fullName,
          role: data.role,
        },
        data.token
      );
      toast.success('Đăng nhập thành công!');
      setTimeout(() => navigate('/'), 1000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#09090b] px-4 py-20 relative overflow-hidden transition-colors duration-300">
      
      {/* Decorative background blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-orange-400/20 dark:bg-orange-500/10 blur-[100px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-green-400/20 dark:bg-green-500/10 blur-[100px]" />

      <div className="w-full max-w-md z-10">
        <div className="glass-container p-8 md:p-10 shadow-2xl dark:shadow-none bg-white/70 dark:bg-zinc-900/70 border border-white/20 dark:border-zinc-800">
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-gradient-to-tr from-green-500 to-orange-400 rounded-2xl flex items-center justify-center shadow-lg shadow-green-500/30 mb-6 transform rotate-3 hover:rotate-6 transition-transform">
              <PawPrint size={32} className="text-white" fill="currentColor" />
            </div>
            <h1 className="text-3xl font-black text-slate-800 dark:text-white mb-2">Chào mừng trở lại!</h1>
            <p className="text-slate-500 dark:text-slate-400">Đăng nhập để tiếp tục hành trình yêu thương động vật cùng PawFund.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Tên đăng nhập</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail size={18} />
                </div>
                <input
                  type="text"
                  className="w-full pl-10 pr-4 py-3 bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl text-slate-800 dark:text-white focus:ring-2 focus:ring-green-500/50 focus:border-green-500 outline-none transition-all"
                  placeholder="Nhập tên đăng nhập..."
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Mật khẩu</label>
                <Link to="/forgot-password" className="text-sm font-medium text-orange-500 hover:text-orange-600 dark:text-orange-400 transition-colors">Quên mật khẩu?</Link>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock size={18} />
                </div>
                <input
                  type="password"
                  className="w-full pl-10 pr-4 py-3 bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl text-slate-800 dark:text-white focus:ring-2 focus:ring-green-500/50 focus:border-green-500 outline-none transition-all"
                  placeholder="Nhập mật khẩu..."
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 mt-2 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 text-white rounded-xl font-bold text-lg shadow-lg shadow-green-500/30 hover:shadow-green-500/50 transform hover:-translate-y-1 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? <Loader2 size={20} className="animate-spin" /> : (
                <>Đăng nhập <ArrowRight size={20} /></>
              )}
            </button>
          </form>

          <p className="text-center mt-8 text-slate-600 dark:text-slate-400">
            Chưa có tài khoản?{' '}
            <Link to="/register" className="font-bold text-green-600 dark:text-green-400 hover:underline">
              Đăng ký ngay
            </Link>
          </p>
          
          <div className="mt-8 p-4 bg-orange-50 dark:bg-orange-500/10 rounded-xl border border-orange-100 dark:border-orange-500/20">
            <p className="text-sm font-bold text-orange-600 dark:text-orange-400 mb-2">🔑 Tài khoản Demo (đã cấp sẵn):</p>
            <div className="flex flex-col gap-2">
              <button onClick={() => setForm({ username: 'superadmin', password: 'admin123' })} className="text-left text-sm text-slate-700 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400 font-medium">
                🛡️ superadmin / admin123 (Super Admin)
              </button>
              <button onClick={() => setForm({ username: 'owner_hn', password: 'owner123' })} className="text-left text-sm text-slate-700 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400 font-medium">
                🏢 owner_hn / owner123 (Chủ Trạm HN)
              </button>
              <button onClick={() => setForm({ username: 'staff_hn', password: 'staff123' })} className="text-left text-sm text-slate-700 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400 font-medium">
                👨‍💼 staff_hn / staff123 (Nhân viên HN)
              </button>
              <button onClick={() => setForm({ username: 'user1', password: 'user123' })} className="text-left text-sm text-slate-700 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400 font-medium">
                👤 user1 / user123 (Người dùng)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
