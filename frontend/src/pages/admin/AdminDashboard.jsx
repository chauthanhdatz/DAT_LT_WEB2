import React, { useState, useEffect } from 'react';
import { dashboardAPI } from '../../services/api';
import { PawPrint, Heart, Users, DollarSign, Activity, FileText, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await dashboardAPI.getStats();
      setStats(res.data.data);
    } catch (error) {
      toast.error('Lỗi khi tải dữ liệu thống kê!');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <Loader2 className="animate-spin text-green-500" size={40} />
      </div>
    );
  }

  const statCards = [
    {
      title: 'Tổng Động Vật',
      value: stats?.totalAnimals || 0,
      icon: <PawPrint size={24} className="text-white" />,
      color: 'bg-green-500',
      lightColor: 'bg-green-100 dark:bg-green-500/20',
      textColor: 'text-green-600 dark:text-green-400'
    },
    {
      title: 'Đang Tìm Chủ',
      value: stats?.availableAnimals || 0,
      icon: <Heart size={24} className="text-white" />,
      color: 'bg-orange-500',
      lightColor: 'bg-orange-100 dark:bg-orange-500/20',
      textColor: 'text-orange-600 dark:text-orange-400'
    },
    {
      title: 'Tổng Quyên Góp (VNĐ)',
      value: stats?.totalDonationAmount?.toLocaleString() || 0,
      icon: <DollarSign size={24} className="text-white" />,
      color: 'bg-blue-500',
      lightColor: 'bg-blue-100 dark:bg-blue-500/20',
      textColor: 'text-blue-600 dark:text-blue-400'
    },
    {
      title: 'Tổng Người Dùng',
      value: stats?.totalUsers || 0,
      icon: <Users size={24} className="text-white" />,
      color: 'bg-purple-500',
      lightColor: 'bg-purple-100 dark:bg-purple-500/20',
      textColor: 'text-purple-600 dark:text-purple-400'
    },
    {
      title: 'Đang Điều Trị',
      value: stats?.inTreatmentAnimals || 0,
      icon: <Activity size={24} className="text-white" />,
      color: 'bg-red-500',
      lightColor: 'bg-red-100 dark:bg-red-500/20',
      textColor: 'text-red-600 dark:text-red-400'
    },
    {
      title: 'Bài Tin Tức',
      value: stats?.totalNews || 0,
      icon: <FileText size={24} className="text-white" />,
      color: 'bg-sky-500',
      lightColor: 'bg-sky-100 dark:bg-sky-500/20',
      textColor: 'text-sky-600 dark:text-sky-400'
    }
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-800 dark:text-white">Tổng quan hệ thống</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2">Dữ liệu thống kê mới nhất từ trung tâm cứu hộ PawFund.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {statCards.map((card, index) => (
          <div key={index} className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-zinc-800 hover:shadow-md transition-shadow group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-1">{card.title}</p>
                <h3 className="text-3xl font-black text-slate-800 dark:text-white">{card.value}</h3>
              </div>
              <div className={`w-14 h-14 rounded-2xl ${card.color} flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform`}>
                {card.icon}
              </div>
            </div>
            <div className={`mt-4 px-3 py-1.5 rounded-lg inline-flex text-xs font-bold ${card.lightColor} ${card.textColor}`}>
              Cập nhật lúc: {new Date().toLocaleTimeString()}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-slate-100 dark:border-zinc-800 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Chi tiết Nhận Nuôi</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-zinc-950 rounded-xl">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Đã nhận nuôi:</span>
              <span className="font-bold text-green-500">{stats?.adoptedAnimals || 0} bé</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-zinc-950 rounded-xl">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Yêu cầu đang chờ duyệt:</span>
              <span className="font-bold text-orange-500">{stats?.pendingAdoptions || 0} đơn</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-zinc-950 rounded-xl">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Hợp đồng hoàn tất:</span>
              <span className="font-bold text-blue-500">{stats?.completedAdoptions || 0} hợp đồng</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-slate-100 dark:border-zinc-800 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Chi tiết Nhân sự</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-zinc-950 rounded-xl">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Tổng Nhân viên:</span>
              <span className="font-bold text-purple-500">{stats?.totalEmployees || 0} người</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-zinc-950 rounded-xl">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Tình nguyện viên:</span>
              <span className="font-bold text-pink-500">{stats?.totalVolunteers || 0} người</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-zinc-950 rounded-xl">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Sự kiện đã tổ chức:</span>
              <span className="font-bold text-teal-500">{stats?.totalEvents || 0} sự kiện</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
