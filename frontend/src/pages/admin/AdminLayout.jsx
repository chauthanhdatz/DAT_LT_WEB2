import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, Users, PawPrint, Heart, FileText, Settings, ShieldAlert, BookOpen, Menu, X, LogOut, Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const menu = [
    { name: 'Tổng quan', path: '/admin', icon: <LayoutDashboard size={20} /> },
    { name: 'Động vật', path: '/admin/animals', icon: <PawPrint size={20} /> },
    { name: 'Nhận nuôi', path: '/admin/adoptions', icon: <Heart size={20} /> },
    { name: 'Cứu hộ', path: '/admin/rescues', icon: <ShieldAlert size={20} /> },
    { name: 'Y tế', path: '/admin/medical', icon: <FileText size={20} /> },
    { name: 'Sự kiện', path: '/admin/events', icon: <BookOpen size={20} /> },
    { name: 'Quyên góp', path: '/admin/donations', icon: <Heart size={20} /> },
    { name: 'Tin tức', path: '/admin/news', icon: <FileText size={20} /> },
    { name: 'Người dùng', path: '/admin/users', icon: <Users size={20} /> },
    { name: 'Cài đặt', path: '/admin/settings', icon: <Settings size={20} /> },
  ];

  const SidebarContent = () => (
    <>
      <div className="p-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <PawPrint className="text-green-500" /> Admin
          </h2>
          <p className="text-sm text-slate-500 mt-1">Xin chào, {user?.fullName}</p>
        </div>
        <button className="lg:hidden text-slate-500" onClick={() => setMobileOpen(false)}>
          <X size={24} />
        </button>
      </div>
      
      <nav className="mt-2 px-4 flex-1 space-y-2 overflow-y-auto pb-6">
        {menu.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all ${
                isActive 
                  ? 'bg-green-500 text-white shadow-md shadow-green-500/30' 
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-green-600 dark:hover:text-green-400'
              }`}
            >
              {item.icon}
              <span className="font-semibold text-[15px]">{item.name}</span>
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-zinc-800">
        <Link to="/" className="flex items-center justify-center gap-2 w-full py-3 mb-2 rounded-xl text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 font-semibold transition-all">
           Về trang chủ
        </Link>
        <button onClick={logout} className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-red-500 bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 font-semibold transition-all">
          <LogOut size={18} /> Đăng xuất
        </button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-zinc-950 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-72 flex-col bg-white dark:bg-zinc-900 border-r border-slate-200 dark:border-zinc-800 z-20 shadow-xl">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      <div className={`fixed inset-0 z-50 lg:hidden transition-opacity ${mobileOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)}></div>
        <aside className={`absolute top-0 left-0 bottom-0 w-72 bg-white dark:bg-zinc-900 flex flex-col transform transition-transform duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <SidebarContent />
        </aside>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Top Navbar */}
        <header className="h-16 bg-white dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between px-4 lg:px-8 z-10">
          <button className="lg:hidden p-2 text-slate-500 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800" onClick={() => setMobileOpen(true)}>
            <Menu size={24} />
          </button>
          
          <div className="flex-1"></div>

          <div className="flex items-center gap-4">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-green-500 to-orange-400 flex items-center justify-center text-white font-bold">
                {user?.fullName?.[0] || 'A'}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8 relative">
          {/* Background decorative */}
          <div className="absolute top-0 left-0 w-full h-64 bg-green-500/10 dark:bg-green-500/5 -z-10 blur-3xl"></div>
          
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
