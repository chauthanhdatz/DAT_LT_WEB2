import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function RoleRoute({ allowedRoles, children }) {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Đang tải...</div>;
  }

  if (!isAuthenticated) {
    toast.error('Vui lòng đăng nhập để tiếp tục!');
    return <Navigate to="/login" replace />;
  }

  const userRole = typeof user?.role === 'object' ? user?.role?.name : user?.role;
  if (!userRole || !allowedRoles.includes(userRole)) {
    toast.error('Bạn không có quyền truy cập trang này!');
    // Redirect to a safe page (e.g. home or 403 page)
    return <Navigate to="/" replace />;
  }

  return children ? children : <Outlet />;
}
