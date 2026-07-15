import React, { useState, useEffect } from 'react';
import { animalAPI, configAPI } from '../../services/api';
import { Plus, Search, Edit2, Trash2, PawPrint, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import AnimalModal from '../../components/AnimalModal';

export default function AnimalManagement() {
  const [animals, setAnimals] = useState([]);
  const [categories, setCategories] = useState(['Chó', 'Mèo']);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentAnimal, setCurrentAnimal] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch configs for categories
      try {
        const confRes = await configAPI.getByKey('ANIMAL_CATEGORIES');
        if (confRes.data.data && confRes.data.data.configValue) {
          setCategories(JSON.parse(confRes.data.data.configValue));
        }
      } catch (err) {
        console.log('No ANIMAL_CATEGORIES config found, using defaults.');
      }

      // Fetch animals
      const res = await animalAPI.getAll({ page: 0, size: 100 });
      setAnimals(res.data.data.content || []);
    } catch (error) {
      toast.error('Lỗi khi lấy dữ liệu!');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa động vật này không?')) {
      try {
        await animalAPI.delete(id);
        toast.success('Xóa thành công!');
        fetchData();
      } catch (error) {
        toast.error('Có lỗi xảy ra khi xóa!');
      }
    }
  };

  const handleSaveAnimal = async (formData, images) => {
    try {
      if (currentAnimal) {
        // Update
        await animalAPI.update(currentAnimal.id, formData);
        // Upload additional images if provided
        if (images && images.length > 0) {
          await animalAPI.uploadImages(currentAnimal.id, images);
        }
        toast.success('Cập nhật thành công!');
      } else {
        // Create
        await animalAPI.create(formData, images);
        toast.success('Thêm mới thành công!');
      }
      fetchData();
    } catch (error) {
      toast.error('Lỗi khi lưu dữ liệu!');
      throw error; // Let modal know it failed
    }
  };

  const openCreateModal = () => {
    setCurrentAnimal(null);
    setIsModalOpen(true);
  };

  const openEditModal = (animal) => {
    setCurrentAnimal(animal);
    setIsModalOpen(true);
  };

  const filteredAnimals = animals.filter(animal => {
    const animalSpecies = animal.species === 'DOG' ? 'Chó' : animal.species === 'CAT' ? 'Mèo' : animal.species;
    return (animal.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
           (animalSpecies || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
           (animal.breed || '').toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-3">
            <PawPrint className="text-green-500" size={32} /> Quản lý động vật
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Dữ liệu được tải động từ MySQL Database</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-green-500/30 transform hover:-translate-y-1 transition-all"
        >
          <Plus size={20} /> Thêm mới
        </button>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-100 dark:border-zinc-800 shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-slate-100 dark:border-zinc-800 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Tìm kiếm theo tên, loài, giống..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg outline-none focus:border-green-500 dark:text-white transition-colors"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="animate-spin text-green-500" size={40} />
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-zinc-950/50">
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Tên / Loài</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Giống</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Trạng thái</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Cứu hộ</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {filteredAnimals.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-10 text-center text-slate-500">Không tìm thấy dữ liệu động vật nào.</td>
                  </tr>
                ) : (
                  filteredAnimals.map((animal) => (
                    <tr key={animal.id} className="hover:bg-slate-50 dark:hover:bg-zinc-950/50 transition-colors">
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-zinc-800 overflow-hidden shrink-0">
                            {animal.images && animal.images.length > 0 ? (
                              <img src={animal.images[0].imageUrl} alt={animal.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-400"><PawPrint size={20} /></div>
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-slate-800 dark:text-white">{animal.name}</p>
                            <p className="text-xs text-slate-500">{animal.species} • {animal.gender === 'MALE' ? 'Đực' : 'Cái'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800 text-slate-600 dark:text-slate-300">
                        {animal.breed || 'N/A'}
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          animal.status === 'AVAILABLE' ? 'bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400' :
                          animal.status === 'IN_TREATMENT' ? 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400' :
                          animal.status === 'ADOPTED' ? 'bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400' :
                          'bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400'
                        }`}>
                          {animal.status === 'AVAILABLE' ? 'Sẵn sàng' : 
                           animal.status === 'IN_TREATMENT' ? 'Điều trị' : 
                           animal.status === 'ADOPTED' ? 'Đã nhận nuôi' : animal.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800 text-slate-600 dark:text-slate-300">
                        {animal.rescueStatus === 'HEALTHY' ? 'Khỏe mạnh' :
                         animal.rescueStatus === 'IN_TREATMENT' ? 'Đang điều trị' :
                         animal.rescueStatus === 'RESCUED' ? 'Mới cứu hộ' : animal.rescueStatus}
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => openEditModal(animal)}
                            className="p-2 text-slate-400 hover:text-blue-500 bg-slate-100 dark:bg-zinc-800 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-colors"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            onClick={() => handleDelete(animal.id)}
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

      <AnimalModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveAnimal}
        animal={currentAnimal}
        categories={categories}
      />

    </div>
  );
}
