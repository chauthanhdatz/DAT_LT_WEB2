import React, { useState, useEffect } from 'react';
import { rescueAPI, animalAPI } from '../../services/api';
import { ShieldAlert, Plus, Search, Edit2, Trash2, Loader2, MapPin, Phone, Eye, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import RescueModal from '../../components/RescueModal';
import RescueViewModal from '../../components/RescueViewModal';
import AnimalModal from '../../components/AnimalModal';

export default function AdminRescueManagement() {
  const [rescues, setRescues] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('ACTIVE'); // 'ACTIVE' or 'ARCHIVE'

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [currentRescue, setCurrentRescue] = useState(null);
  
  const [isAnimalModalOpen, setIsAnimalModalOpen] = useState(false);
  const [pendingRescueIdForAnimal, setPendingRescueIdForAnimal] = useState(null);

  const categories = ['Chó', 'Mèo', 'Khác'];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch rescues
      const res = await rescueAPI.getAll({ page: 0, size: 100 });
      setRescues(res.data.data.content || []);
      
      // Fetch animals for dropdown (in a real app you might want to paginate or search this)
      const animalRes = await animalAPI.getAll({ page: 0, size: 1000 });
      setAnimals(animalRes.data.data.content || []);
    } catch (error) {
      toast.error('Lỗi khi tải dữ liệu!');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa ca cứu hộ này?')) {
      try {
        await rescueAPI.delete(id);
        toast.success('Xóa thành công!');
        fetchData();
      } catch (error) {
        toast.error('Lỗi khi xóa!');
      }
    }
  };

  const handleSaveRescue = async (formData) => {
    try {
      let savedRescue;
      if (currentRescue) {
        savedRescue = (await rescueAPI.update(currentRescue.id, formData)).data.data;
        toast.success('Cập nhật thành công!');
      } else {
        savedRescue = (await rescueAPI.create(formData)).data.data;
        toast.success('Thêm mới thành công!');
      }
      
      fetchData();

      // Nếu ca cứu hộ thành công mà chưa có hồ sơ thú cưng, mở form tạo thú cưng
      if (formData.status === 'COMPLETED' && !formData.animal) {
        setPendingRescueIdForAnimal(savedRescue.id);
        setIsAnimalModalOpen(true);
        toast('Hãy tạo hồ sơ cho bé để nhập chuồng nhé!', { icon: '🐶' });
      }

    } catch (error) {
      toast.error('Có lỗi xảy ra khi lưu!');
      throw error;
    }
  };

  const handleSaveAnimal = async (animalData, images) => {
    try {
      // Create new animal
      const res = await animalAPI.create(animalData, images);
      const newAnimal = res.data.data;
      toast.success('Đã tạo hồ sơ thú cưng thành công!');

      // Link to rescue
      if (pendingRescueIdForAnimal) {
        // Find existing rescue to preserve its other fields
        const rescueToUpdate = rescues.find(r => r.id === pendingRescueIdForAnimal);
        if (rescueToUpdate) {
          const updatePayload = {
            ...rescueToUpdate,
            animal: { id: newAnimal.id }
          };
          await rescueAPI.update(pendingRescueIdForAnimal, updatePayload);
          toast.success('Đã liên kết thú cưng với ca cứu hộ!');
        }
      }
      
      fetchData();
      setIsAnimalModalOpen(false);
      setPendingRescueIdForAnimal(null);
    } catch (error) {
      toast.error('Lỗi khi lưu hồ sơ thú cưng!');
      throw error;
    }
  };

  const handleQuickComplete = async (rescue) => {
    if (window.confirm('Xác nhận ca cứu hộ này đã hoàn thành?')) {
      try {
        const updateData = { ...rescue, status: 'COMPLETED' };
        const savedRescue = (await rescueAPI.update(rescue.id, updateData)).data.data;
        toast.success('Đã đánh dấu hoàn thành!');
        fetchData();
        
        if (!rescue.animal) {
          setPendingRescueIdForAnimal(savedRescue.id);
          setIsAnimalModalOpen(true);
          toast('Hãy tạo hồ sơ cho bé để nhập chuồng nhé!', { icon: '🐶' });
        }
      } catch (error) {
        toast.error('Có lỗi xảy ra!');
      }
    }
  };

  const openCreateModal = () => {
    setCurrentRescue(null);
    setIsModalOpen(true);
  };

  const openEditModal = (rescue) => {
    setCurrentRescue(rescue);
    setIsModalOpen(true);
  };

  const openViewModal = (rescue) => {
    setCurrentRescue(rescue);
    setIsViewModalOpen(true);
  };

  const filteredRescues = rescues.filter(rescue => {
    const matchesSearch = (rescue.animal?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (rescue.location || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesTab = activeTab === 'ACTIVE' 
      ? (rescue.status !== 'COMPLETED' && rescue.status !== 'CANCELLED')
      : (rescue.status === 'COMPLETED' || rescue.status === 'CANCELLED');

    return matchesSearch && matchesTab;
  });

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-3">
            <ShieldAlert className="text-red-500" size={32} /> Quản lý cứu hộ
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Theo dõi và quản lý các ca cứu hộ động vật.</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="flex items-center gap-2 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-red-500/30 transform hover:-translate-y-1 transition-all"
        >
          <Plus size={20} /> Tạo ca cứu hộ mới
        </button>
      </div>

      <div className="flex gap-6 mb-6 border-b border-slate-200 dark:border-zinc-800">
        <button 
          onClick={() => setActiveTab('ACTIVE')}
          className={`pb-3 font-bold transition-colors border-b-2 ${activeTab === 'ACTIVE' ? 'border-red-500 text-red-500' : 'border-transparent text-slate-500 hover:text-slate-400 dark:hover:text-slate-300'}`}
        >
          Đang xử lý
        </button>
        <button 
          onClick={() => setActiveTab('ARCHIVE')}
          className={`pb-3 font-bold transition-colors border-b-2 ${activeTab === 'ARCHIVE' ? 'border-red-500 text-red-500' : 'border-transparent text-slate-500 hover:text-slate-400 dark:hover:text-slate-300'}`}
        >
          Lưu trữ (Đã hoàn thành)
        </button>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-100 dark:border-zinc-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-zinc-800 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Tìm kiếm theo tên thú cưng, địa điểm..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg outline-none focus:border-red-500 dark:text-white transition-colors"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="animate-spin text-red-500" size={40} />
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-zinc-950/50">
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Thú cưng</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Ngày cứu hộ</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Địa điểm / Báo tin</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Trạng thái</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {filteredRescues.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-10 text-center text-slate-500">Không tìm thấy ca cứu hộ nào.</td>
                  </tr>
                ) : (
                  filteredRescues.map((rescue) => (
                    <tr key={rescue.id} className="hover:bg-slate-50 dark:hover:bg-zinc-950/50 transition-colors">
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800 font-bold text-slate-800 dark:text-white">
                        {rescue.animal?.name || 'Không xác định'}
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800 text-slate-600 dark:text-slate-300">
                        {new Date(rescue.rescueDate).toLocaleDateString('vi-VN')}
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800 text-slate-600 dark:text-slate-300 text-sm">
                        <div className="flex items-center gap-1 mb-1"><MapPin size={14} className="text-red-400"/> {rescue.location}</div>
                        <div className="flex items-center gap-1"><Phone size={14} className="text-red-400"/> {rescue.reporterPhone || 'N/A'}</div>
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          rescue.status === 'COMPLETED' ? 'bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400' :
                          rescue.status === 'IN_PROGRESS' ? 'bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400' :
                          rescue.status === 'CANCELLED' ? 'bg-slate-100 text-slate-600 dark:bg-slate-500/20 dark:text-slate-400' :
                          'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400'
                        }`}>
                          {rescue.status === 'COMPLETED' ? 'Hoàn thành' : 
                           rescue.status === 'IN_PROGRESS' ? 'Đang xử lý' : 
                           rescue.status === 'CANCELLED' ? 'Đã hủy' : 'Chờ xử lý'}
                        </span>
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {activeTab === 'ACTIVE' && (
                            <button 
                              onClick={() => handleQuickComplete(rescue)}
                              className="p-2 text-slate-400 hover:text-green-500 bg-slate-100 dark:bg-zinc-800 hover:bg-green-50 dark:hover:bg-green-500/10 rounded-lg transition-colors"
                              title="Đánh dấu hoàn thành"
                            >
                              <CheckCircle size={16} />
                            </button>
                          )}
                          <button  
                            onClick={() => openViewModal(rescue)}
                            className="p-2 text-slate-400 hover:text-emerald-500 bg-slate-100 dark:bg-zinc-800 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-lg transition-colors"
                            title="Xem chi tiết"
                          >
                            <Eye size={16} />
                          </button>
                          <button 
                            onClick={() => openEditModal(rescue)}
                            className="p-2 text-slate-400 hover:text-blue-500 bg-slate-100 dark:bg-zinc-800 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-colors"
                            title="Chỉnh sửa"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            onClick={() => handleDelete(rescue.id)} 
                            className="p-2 text-slate-400 hover:text-red-500 bg-slate-100 dark:bg-zinc-800 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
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

      <RescueModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveRescue}
        rescue={currentRescue}
        animals={animals}
      />

      <RescueViewModal 
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        rescue={currentRescue}
      />

      <AnimalModal  
        isOpen={isAnimalModalOpen}
        onClose={() => {
          setIsAnimalModalOpen(false);
          setPendingRescueIdForAnimal(null);
        }}
        onSave={handleSaveAnimal}
        animal={null}
        categories={categories}
      />
    </div>
  );
}
