import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { PawPrint, LogOut, User, LayoutDashboard, Menu, X, Sun, Moon } from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, isEmployee, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  const navLinks = [
    { to: '/animals', label: 'Nhận Nuôi' },
    { to: '/rescues', label: 'Cứu Hộ' },
    { to: '/events', label: 'Sự Kiện' },
    { to: '/donations', label: 'Quyên Góp' },
    { to: '/blog', label: 'Cẩm Nang' },
  ];

  return (
    <>
      <header className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md shadow-sm py-3' : 'bg-transparent py-5'}`}>
        <div className="container mx-auto px-4 flex items-center justify-between">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-gradient-to-tr from-green-500 to-orange-400 rounded-full flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
              <PawPrint size={20} className="text-white" fill="currentColor" />
            </div>
            <span className={`text-xl font-black tracking-widest uppercase ${scrolled ? 'text-slate-800 dark:text-white' : 'text-slate-800 dark:text-white drop-shadow-sm'} transition-colors`}>
              PawFund
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map(link => {
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-4 py-2 rounded-full font-bold text-[15px] transition-all ${
                    active 
                      ? 'bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400' 
                      : 'text-slate-600 dark:text-slate-300 hover:bg-green-50/50 dark:hover:bg-green-500/10 hover:text-green-500 dark:hover:text-green-400'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Right */}
          <div className="hidden lg:flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
              aria-label="Toggle Dark Mode"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {isAuthenticated ? (
              <div className="relative group/user">
                <div className="flex items-center gap-3 cursor-pointer p-1.5 pr-4 rounded-full bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 hover:border-green-300 dark:hover:border-green-500/50 transition-colors">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-green-400 to-orange-400 flex items-center justify-center text-white font-bold shadow-sm">
                    {user?.fullName?.[0] || user?.username?.[0] || '?'}
                  </div>
                  <span className="font-bold text-slate-700 dark:text-slate-200 text-sm max-w-[100px] truncate">
                    {user?.fullName || user?.username}
                  </span>
                </div>

                <div className="absolute top-full right-0 mt-2 w-48 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-2xl shadow-lg opacity-0 invisible group-hover/user:opacity-100 group-hover/user:visible transition-all duration-200 overflow-hidden py-2 z-50">
                  {(isAdmin || isEmployee) && (
                    <Link to="/admin" className="flex items-center gap-3 px-5 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-green-500 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-500/10 transition-colors">
                      <LayoutDashboard size={18} /> Admin Panel
                    </Link>
                  )}
                  <Link to="/profile" className="flex items-center gap-3 px-5 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-green-500 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-500/10 transition-colors">
                    <User size={18} /> Hồ sơ
                  </Link>
                  <div className="h-px bg-slate-100 dark:bg-zinc-800 my-1"></div>
                  <button onClick={logout} className="w-full flex items-center gap-3 px-5 py-2.5 text-sm font-bold text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors">
                    <LogOut size={18} /> Đăng xuất
                  </button>
                </div>
              </div>
            ) : (
              <>
                <Link to="/login" className="px-5 py-2 rounded-full font-bold text-[15px] text-slate-600 dark:text-slate-300 hover:text-green-600 dark:hover:text-green-400 transition-colors">
                  Đăng nhập
                </Link>
                <Link to="/register" className="px-5 py-2 rounded-full font-bold text-[15px] text-white bg-gradient-to-r from-green-500 to-green-600 hover:scale-105 transition-transform shadow-md shadow-green-500/20">
                  Đăng ký
                </Link>
              </>
            )}
          </div>

          {/* Mobile Toggle */}
          <div className="flex items-center gap-2 lg:hidden">
            <button onClick={toggleTheme} className="p-2 text-slate-600 dark:text-slate-300">
              {isDarkMode ? <Sun size={24} /> : <Moon size={24} />}
            </button>
            <button className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-xl transition-colors" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <div className={`fixed inset-0 z-40 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-xl transition-all duration-300 lg:hidden ${mobileOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>
        <div className="flex flex-col h-full pt-24 px-6 pb-8">
          <nav className="flex flex-col gap-2 flex-1">
            {navLinks.map(link => {
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-6 py-4 rounded-2xl text-lg font-bold transition-all ${
                    active 
                      ? 'bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400' 
                      : 'text-slate-600 dark:text-slate-300 hover:bg-green-50/50 hover:text-green-500'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-slate-100 dark:border-zinc-800 pt-6 mt-6">
            {isAuthenticated ? (
              <div className="flex flex-col gap-2">
                {(isAdmin || isEmployee) && (
                  <Link to="/admin" className="flex items-center gap-3 px-6 py-4 rounded-2xl text-lg font-bold text-slate-600 dark:text-slate-300 hover:text-green-500 hover:bg-green-50 dark:hover:bg-green-500/10">
                    <LayoutDashboard size={22} className="text-green-500" /> Admin Panel
                  </Link>
                )}
                <Link to="/profile" className="flex items-center gap-3 px-6 py-4 rounded-2xl text-lg font-bold text-slate-600 dark:text-slate-300 hover:text-green-500 hover:bg-green-50 dark:hover:bg-green-500/10">
                  <User size={22} className="text-green-500" /> Hồ sơ
                </Link>
                <button onClick={logout} className="flex items-center gap-3 px-6 py-4 rounded-2xl text-lg font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 text-left w-full">
                  <LogOut size={22} /> Đăng xuất
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <Link to="/login" className="px-6 py-4 rounded-2xl text-lg font-bold text-center text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700">
                  Đăng nhập
                </Link>
                <Link to="/register" className="px-6 py-4 rounded-2xl text-lg font-bold text-center text-white bg-gradient-to-r from-green-500 to-green-600 shadow-md shadow-green-500/20">
                  Đăng ký ngay
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}