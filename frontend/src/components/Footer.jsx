import React from 'react';
import { Link } from 'react-router-dom';
import { PawPrint, Mail, Phone, MapPin, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white dark:bg-zinc-950 border-t border-slate-100 dark:border-zinc-800 transition-colors duration-300">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-tr from-green-500 to-orange-400 rounded-full flex items-center justify-center shadow-sm">
                <PawPrint size={20} className="text-white" fill="currentColor" />
              </div>
              <span className="text-xl font-black tracking-widest uppercase text-slate-800 dark:text-white">
                PawFund
              </span>
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">
              Kết nối yêu thương, tìm mái ấm cho thú cưng bị bỏ rơi và lan tỏa thông điệp bảo vệ động vật tại Việt Nam.
            </p>
          </div>
          
          {/* Explore */}
          <div className="space-y-4">
            <h4 className="text-lg font-bold text-slate-800 dark:text-white">Khám phá</h4>
            <div className="flex flex-col gap-2">
              <Link to="/animals" className="text-slate-600 dark:text-slate-400 hover:text-green-500 dark:hover:text-green-400 transition-colors text-sm">Thú cưng cần nhà</Link>
              <Link to="/rescues" className="text-slate-600 dark:text-slate-400 hover:text-green-500 dark:hover:text-green-400 transition-colors text-sm">Trạm cứu hộ</Link>
              <Link to="/events" className="text-slate-600 dark:text-slate-400 hover:text-green-500 dark:hover:text-green-400 transition-colors text-sm">Sự kiện</Link>
              <Link to="/donations" className="text-slate-600 dark:text-slate-400 hover:text-green-500 dark:hover:text-green-400 transition-colors text-sm">Quyên góp</Link>
              <a href="http://localhost:8080/swagger-ui/index.html" target="_blank" rel="noopener noreferrer" className="text-slate-600 dark:text-slate-400 hover:text-orange-500 transition-colors text-sm font-medium">API Docs (Swagger)</a>
            </div>
          </div>

          {/* Account */}
          <div className="space-y-4">
            <h4 className="text-lg font-bold text-slate-800 dark:text-white">Tài khoản</h4>
            <div className="flex flex-col gap-2">
              <Link to="/login" className="text-slate-600 dark:text-slate-400 hover:text-green-500 dark:hover:text-green-400 transition-colors text-sm">Đăng nhập</Link>
              <Link to="/register" className="text-slate-600 dark:text-slate-400 hover:text-green-500 dark:hover:text-green-400 transition-colors text-sm">Đăng ký</Link>
              <Link to="/profile" className="text-slate-600 dark:text-slate-400 hover:text-green-500 dark:hover:text-green-400 transition-colors text-sm">Hồ sơ cá nhân</Link>
            </div>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h4 className="text-lg font-bold text-slate-800 dark:text-white">Liên hệ</h4>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400 text-sm">
                <Mail size={16} className="text-orange-400" />
                <span>contact@pawfund.pets</span>
              </div>
              <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400 text-sm">
                <Phone size={16} className="text-orange-400" />
                <span>0901-234-567</span>
              </div>
              <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400 text-sm">
                <MapPin size={16} className="text-orange-400" />
                <span>TP. Hồ Chí Minh, Việt Nam</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-100 dark:border-zinc-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-slate-500 dark:text-slate-500 text-sm flex items-center gap-1">
            © 2026 PawFund. Made with <Heart size={14} className="text-red-500 animate-pulse" fill="currentColor" /> for pets.
          </p>
          <div className="flex gap-4">
            {/* Social icons can go here */}
          </div>
        </div>
      </div>
    </footer>
  );
}
