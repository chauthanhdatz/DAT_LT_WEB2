import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { animalAPI, configAPI } from '../../../services/api';
import { PawPrint, Heart, Info, CheckCircle2, ArrowLeft, Loader2, Syringe, Weight, Ruler, Edit } from 'lucide-react';
import toast from 'react-hot-toast';
import AdoptionModal from '../../../components/AdoptionModal';
import AnimalModal from '../../../components/AnimalModal';
import { useAuth } from '../../../context/AuthContext';
import { getFullImageUrl } from '../../../utils/imageUtils';

export default function AnimalDetail() {
  const { id } = useParams();
  const { isAuthenticated, isAdmin, isEmployee } = useAuth();
  const navigate = useNavigate();
  const [animal, setAnimal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAdoptionModalOpen, setIsAdoptionModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [categories, setCategories] = useState(['Chó', 'Mèo']);

  useEffect(() => {
    fetchAnimalDetail();
  }, [id]);

  const fetchAnimalDetail = async () => {
    try {
      setLoading(true);
      // Fetch categories
      try {
        const confRes = await configAPI.getByKey('ANIMAL_CATEGORIES');
        if (confRes.data.data && confRes.data.data.configValue) {
          setCategories(JSON.parse(confRes.data.data.configValue));
        }
      } catch (err) {
        console.log('Using default categories');
      }

      const res = await animalAPI.getById(id);
      setAnimal(res.data.data);
    } catch (error) {
      toast.error('Không tìm thấy thông tin thú cưng!');
    } finally {
      setLoading(false);
    }
  };

  const handleEditSave = async (formData, images) => {
    try {
      await animalAPI.update(animal.id, formData);
      if (images && images.length > 0) {
        await animalAPI.uploadImages(animal.id, images);
      }
      toast.success('Cập nhật thông tin thành công!');
      fetchAnimalDetail();
    } catch (error) {
      toast.error('Lỗi khi cập nhật!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-zinc-950">
        <Loader2 className="animate-spin text-green-500" size={48} />
      </div>
    );
  }

  if (!animal) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-zinc-950">
        <PawPrint size={64} className="text-slate-300 mb-4" />
        <h2 className="text-2xl font-bold text-slate-700 dark:text-slate-300">Không tìm thấy thú cưng</h2>
        <Link to="/animals" className="mt-4 text-green-500 hover:underline">Quay lại danh sách</Link>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-20 px-4 min-h-screen bg-slate-50 dark:bg-zinc-950 transition-colors">
      <div className="container mx-auto max-w-6xl">
        
        <Link to="/animals" className="inline-flex items-center gap-2 text-slate-500 hover:text-green-500 mb-8 font-medium transition-colors">
          <ArrowLeft size={20} /> Quay lại danh sách
        </Link>

        <div className="bg-white dark:bg-zinc-900 rounded-3xl overflow-hidden shadow-sm border border-slate-100 dark:border-zinc-800">
          <div className="grid grid-cols-1 md:grid-cols-2">
            
            {/* Image Gallery */}
            <div className="bg-slate-100 dark:bg-zinc-950 h-[400px] md:h-auto relative group">
              {animal.images && animal.images.length > 0 ? (
                <img src={getFullImageUrl(animal.images[0].imageUrl)} alt={animal.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <PawPrint size={64} className="text-slate-300" />
                </div>
              )}
              <div className="absolute top-6 left-6">
                <span className={`px-4 py-2 backdrop-blur-md text-white text-sm font-bold rounded-full shadow-lg ${
                  animal.status === 'AVAILABLE' ? 'bg-green-500/90' : 
                  animal.status === 'ADOPTED' ? 'bg-blue-500/90' : 'bg-orange-500/90'
                }`}>
                  {animal.status === 'AVAILABLE' ? 'Có thể nhận nuôi' : 
                   animal.status === 'ADOPTED' ? 'Đã có chủ' : 'Đang điều trị'}
                </span>
              </div>
            </div>

            {/* Info Section */}
            <div className="p-8 md:p-12">
              <div className="flex items-center gap-4 mb-4">
                <h1 className="text-4xl font-black text-slate-800 dark:text-white">{animal.name}</h1>
                <span className="text-3xl">{animal.species === 'DOG' || animal.species === 'Chó' ? '🐶' : '🐱'}</span>
                <span className="text-3xl">{animal.gender === 'MALE' ? '♂️' : '♀️'}</span>
                {(isAdmin || isEmployee) && (
                  <button 
                    onClick={() => setIsEditModalOpen(true)}
                    className="ml-auto p-2 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-600 dark:text-slate-300 rounded-xl transition-colors"
                    title="Chỉnh sửa thông tin"
                  >
                    <Edit size={20} />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2 mb-8">
                <span className="px-4 py-1.5 bg-green-50 dark:bg-green-500/10 text-green-700 dark:text-green-400 font-bold rounded-full text-sm">
                  {animal.breed}
                </span>
                <span className="px-4 py-1.5 bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 font-bold rounded-full text-sm">
                  {animal.ageMonths} tháng tuổi
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-slate-50 dark:bg-zinc-950 p-4 rounded-2xl flex items-center gap-4">
                  <div className="w-10 h-10 bg-orange-100 dark:bg-orange-500/20 text-orange-500 rounded-full flex items-center justify-center shrink-0">
                    <Weight size={20} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-bold uppercase">Cân nặng</p>
                    <p className="font-bold text-slate-700 dark:text-slate-300">{animal.weight} kg</p>
                  </div>
                </div>
                <div className="bg-slate-50 dark:bg-zinc-950 p-4 rounded-2xl flex items-center gap-4">
                  <div className="w-10 h-10 bg-purple-100 dark:bg-purple-500/20 text-purple-500 rounded-full flex items-center justify-center shrink-0">
                    <Ruler size={20} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-bold uppercase">Màu lông</p>
                    <p className="font-bold text-slate-700 dark:text-slate-300">{animal.color}</p>
                  </div>
                </div>
              </div>

              <div className="mb-8 space-y-4">
                <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <Info size={18} className="text-blue-500" /> Tình trạng sức khỏe
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
                    <CheckCircle2 size={18} className={animal.vaccinated ? "text-green-500" : "text-slate-300"} />
                    <span>Tiêm phòng vaccine</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
                    <CheckCircle2 size={18} className={animal.neutered ? "text-green-500" : "text-slate-300"} />
                    <span>Đã triệt sản</span>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-zinc-950 rounded-xl text-sm text-slate-600 dark:text-slate-400">
                    <span className="font-bold">Ghi chú y tế: </span> {animal.healthStatus || 'Khỏe mạnh'}
                  </div>
                </div>
              </div>

              <div className="mb-10">
                <h3 className="font-bold text-slate-800 dark:text-white mb-3">Về {animal.name}</h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">
                  {animal.description}
                </p>
              </div>

              {animal.status === 'AVAILABLE' ? (
                <button 
                  onClick={() => {
                    if (!isAuthenticated) {
                      toast.error('Vui lòng đăng nhập để đăng ký nhận nuôi!');
                      navigate('/login');
                    } else {
                      setIsAdoptionModalOpen(true);
                    }
                  }}
                  className="w-full py-4 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 text-white rounded-xl font-bold text-lg shadow-lg shadow-green-500/30 transform hover:-translate-y-1 transition-all flex justify-center items-center gap-2"
                >
                  <Heart size={20} /> Đăng ký nhận nuôi {animal.name}
                </button>
              ) : animal.status === 'ADOPTED' ? (
                <button disabled className="w-full py-4 bg-slate-100 dark:bg-zinc-800 text-slate-400 rounded-xl font-bold text-lg cursor-not-allowed">
                  Bé đã được nhận nuôi thành công
                </button>
              ) : (
                <button disabled className="w-full py-4 bg-slate-100 dark:bg-zinc-800 text-slate-400 rounded-xl font-bold text-lg cursor-not-allowed">
                  Hiện đang điều trị, chưa thể nhận nuôi
                </button>
              )}
            </div>
          </div>
        </div>

      </div>
      
      <AdoptionModal 
        isOpen={isAdoptionModalOpen}
        onClose={() => setIsAdoptionModalOpen(false)}
        animal={animal}
      />

      {(isAdmin || isEmployee) && (
        <AnimalModal 
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSave={handleEditSave}
          animal={animal}
          categories={categories}
        />
      )}
    </div>
  );
}
