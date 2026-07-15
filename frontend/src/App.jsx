import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
const Home = React.lazy(() => import('./features/home/pages/Home'));
const Login = React.lazy(() => import('./features/auth/pages/Login'));
const Register = React.lazy(() => import('./features/auth/pages/Register'));
const AnimalList = React.lazy(() => import('./features/animal/pages/AnimalList'));
const RescueList = React.lazy(() => import('./features/rescue/pages/RescueList'));
const ReportRescue = React.lazy(() => import('./features/rescue/pages/ReportRescue'));
const Donate = React.lazy(() => import('./features/donation/pages/Donate'));
const EventList = React.lazy(() => import('./features/event/pages/EventList'));
const EventDetail = React.lazy(() => import('./features/event/pages/EventDetail'));
const AnimalDetail = React.lazy(() => import('./features/animal/pages/AnimalDetail'));
const Blog = React.lazy(() => import('./features/news/pages/Blog'));
const BlogPost = React.lazy(() => import('./features/news/pages/BlogPost'));
const Profile = React.lazy(() => import('./features/user/pages/Profile'));
import ProtectedRoute from './routes/ProtectedRoute';
import RoleRoute from './routes/RoleRoute';

// Admin Pages
const AdminLayout = React.lazy(() => import('./pages/admin/AdminLayout'));
const AdminDashboard = React.lazy(() => import('./pages/admin/AdminDashboard'));
const AnimalManagement = React.lazy(() => import('./pages/admin/AnimalManagement'));
const AdminRescueManagement = React.lazy(() => import('./pages/admin/AdminRescueManagement'));
const AdminEventManagement = React.lazy(() => import('./pages/admin/AdminEventManagement'));
const AdminSettings = React.lazy(() => import('./pages/admin/AdminSettings'));
const AdminAdoptionManagement = React.lazy(() => import('./pages/admin/AdminAdoptionManagement'));
const AdminDonationManagement = React.lazy(() => import('./pages/admin/AdminDonationManagement'));
const AdminUserManagement = React.lazy(() => import('./pages/admin/AdminUserManagement'));
const AdminMedicalRecordManagement = React.lazy(() => import('./pages/admin/AdminMedicalRecordManagement'));
const AdminNewsManagement = React.lazy(() => import('./pages/admin/AdminNewsManagement'));

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Toaster position="top-right" />
        <BrowserRouter>
          <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Đang tải...</div>}>
            <Routes>
              {/* Admin Routes */}
              <Route path="/admin" element={
                <RoleRoute allowedRoles={['SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF']}>
                  <AdminLayout />
                </RoleRoute>
              }>
                <Route index element={<AdminDashboard />} />
                <Route path="animals" element={<AnimalManagement />} />
                <Route path="rescues" element={<AdminRescueManagement />} />
                <Route path="events" element={<AdminEventManagement />} />
                <Route path="settings" element={<AdminSettings />} />
                <Route path="adoptions" element={<AdminAdoptionManagement />} />
                <Route path="donations" element={<AdminDonationManagement />} />
                <Route path="users" element={<AdminUserManagement />} />
                <Route path="medical" element={<AdminMedicalRecordManagement />} />
                <Route path="news" element={<AdminNewsManagement />} />
              </Route>

              {/* Public/User Routes */}
              <Route
                path="*"
                element={
                  <div className="flex flex-col min-h-screen bg-[#fafaf9] dark:bg-[#09090b] relative transition-colors duration-300">
                    <Navbar />
                    <main className="flex-1 w-full flex flex-col relative z-0">
                      <div className="flex-1 w-full">
                        <Routes>
                          <Route path="/" element={<Home />} />
                          <Route path="/login" element={<Login />} />
                          <Route path="/register" element={<Register />} />
                          <Route path="/animals" element={<AnimalList />} />
                          <Route path="/rescues" element={<RescueList />} />
                          <Route path="/rescues/report" element={<ReportRescue />} />
                          <Route path="/donations" element={<Donate />} />
                          <Route path="/events" element={<EventList />} />
                          <Route path="/events/:id" element={<EventDetail />} />
                          <Route path="/animals/:id" element={<AnimalDetail />} />
                          <Route path="/profile" element={
                            <ProtectedRoute>
                              <Profile />
                            </ProtectedRoute>
                          } />
                          <Route path="/blog" element={<Blog />} />
                          <Route path="/blog/:id" element={<BlogPost />} />
                        </Routes>
                      </div>
                      <Footer />
                    </main>
                  </div>
                }
              />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
