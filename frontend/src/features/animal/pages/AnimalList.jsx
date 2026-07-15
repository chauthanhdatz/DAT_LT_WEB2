import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { animalAPI, configAPI } from '../../../services/api';
import { Search, MapPin, Heart, Loader2, PawPrint } from 'lucide-react';
import toast from 'react-hot-toast';
import { getFullImageUrl } from '../../../utils/imageUtils';

export default function AnimalList() {
  const [animals, setAnimals] = useState([]);
  const [categories, setCategories] = useState(['Chó', 'Mèo']);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 32;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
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

      // Fetch animals
      const res = await animalAPI.getAll({ page: 0, size: 1000 });
      setAnimals(res.data.data.content || []);
    } catch (error) {
      toast.error('Lỗi khi lấy danh sách thú cưng!');
    } finally {
      setLoading(false);
    }
  };

  const filteredAnimals = animals.filter(animal => {
    const animalSpecies = animal.species === 'DOG' ? 'Chó' : animal.species === 'CAT' ? 'Mèo' : animal.species;
    const matchesSearch = 
      (animal.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (animalSpecies || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (animal.breed || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'ALL' || animalSpecies === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const getEmojiForSpecies = (species) => {
    const s = species.toLowerCase();
    if (s.includes('chó') || s === 'dog') return '🐶';
    if (s.includes('mèo') || s === 'cat') return '🐱';
    if (s.includes('chim') || s === 'bird') return '🐦';
    if (s.includes('thỏ') || s === 'rabbit') return '🐰';
    if (s.includes('rùa') || s === 'turtle') return '🐢';
    return '🐾';
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentAnimals = filteredAnimals.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredAnimals.length / itemsPerPage);

  return (
    <div className="pt-24 pb-20 px-4 min-h-screen bg-slate-50 dark:bg-zinc-950 transition-colors">
      <div className="container mx-auto max-w-7xl">
        
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto mb-12 animate-fadeInUp">
          <h1 className="text-4xl md:text-5xl font-black text-slate-800 dark:text-white mb-4">
            Tìm người bạn đồng hành
          </h1>
          <p className="text-lg text-slate-500 dark:text-slate-400">
            Mỗi sinh mệnh đều xứng đáng có một mái ấm. Hãy mở rộng vòng tay chào đón các bé về nhà.
          </p>
        </div>

        {/* Filter Section */}
        <div className="bg-white dark:bg-zinc-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-zinc-800 mb-10 flex flex-col md:flex-row gap-4 animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
              type="text" 
              placeholder="Tìm kiếm theo tên, giống loài (vd: Corgi, Mèo Anh...)" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-green-500 dark:text-white transition-colors"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
            <button 
              onClick={() => setSelectedCategory('ALL')}
              className={`px-6 py-3 font-bold rounded-xl transition-colors whitespace-nowrap ${
                selectedCategory === 'ALL' 
                  ? 'bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400' 
                  : 'bg-slate-50 dark:bg-zinc-950 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800'
              }`}
            >
              Tất cả
            </button>
            
            {categories.map((cat, idx) => (
              <button 
                key={idx}
                onClick={() => setSelectedCategory(cat)}
                className={`px-6 py-3 font-bold rounded-xl transition-colors whitespace-nowrap ${
                  selectedCategory === cat 
                    ? 'bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400' 
                    : 'bg-slate-50 dark:bg-zinc-950 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid Section */}
        {loading ? (
          <div className="flex justify-center items-center py-32">
            <Loader2 className="animate-spin text-green-500" size={48} />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredAnimals.length === 0 ? (
              <div className="col-span-full text-center py-20">
                <div className="inline-flex w-20 h-20 bg-slate-100 dark:bg-zinc-900 rounded-full items-center justify-center mb-4">
                  <Search className="text-slate-400" size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-700 dark:text-slate-300">Không tìm thấy thú cưng nào</h3>
                <p className="text-slate-500 mt-2">Vui lòng thử lại với bộ lọc hoặc từ khóa khác.</p>
              </div>
            ) : (
              currentAnimals.map((animal, index) => (
                <div 
                  key={animal.id} 
                  className="bg-white dark:bg-zinc-900 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl border border-slate-100 dark:border-zinc-800 transform hover:-translate-y-2 transition-all duration-300 animate-fadeInUp"
                  style={{ animationDelay: `${0.1 * (index % 10)}s` }}
                >
                  <div className="relative h-64 overflow-hidden group">
                    {animal.images && animal.images.length > 0 ? (
                      <img 
                        src={getFullImageUrl(animal.images[0].imageUrl)} 
                        alt={animal.name} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-slate-200 dark:bg-zinc-800 flex items-center justify-center">
                        <PawPrint size={48} className="text-slate-400" />
                      </div>
                    )}
                    
                    {/* Status Badge */}
                    <div className="absolute top-4 left-4">
                      {animal.status === 'AVAILABLE' ? (
                        <span className="px-3 py-1.5 bg-green-500/90 backdrop-blur-md text-white text-xs font-bold rounded-full shadow-lg">
                          Có thể nhận nuôi
                        </span>
                      ) : (
                        <span className="px-3 py-1.5 bg-orange-500/90 backdrop-blur-md text-white text-xs font-bold rounded-full shadow-lg">
                          {animal.status === 'IN_TREATMENT' ? 'Đang điều trị' : 'Không sẵn sàng'}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-2xl font-black text-slate-800 dark:text-white line-clamp-1">{animal.name}</h3>
                      <span className="text-2xl">{getEmojiForSpecies(animal.species)}</span>
                    </div>
                    
                    <p className="text-green-600 dark:text-green-400 font-bold text-sm mb-4">
                      {animal.species} {animal.breed && `• ${animal.breed}`} {animal.ageMonths && `• ${animal.ageMonths} tháng`}
                    </p>

                    <p className="text-slate-500 dark:text-slate-400 text-sm line-clamp-2 mb-6 h-10">
                      {animal.description}
                    </p>

                    <Link 
                      to={`/animals/${animal.id}`}
                      className="w-full flex items-center justify-center gap-2 py-3.5 bg-slate-50 hover:bg-green-500 text-slate-700 hover:text-white dark:bg-zinc-950 dark:hover:bg-green-500 dark:text-slate-300 dark:hover:text-white rounded-xl font-bold transition-colors group"
                    >
                      <Heart size={18} className="group-hover:scale-110 transition-transform" /> Xem chi tiết
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Pagination Controls */}
        {!loading && totalPages > 1 && (
          <div className="flex justify-center items-center gap-4 mt-12 animate-fadeInUp">
            <button 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-6 py-2.5 rounded-xl font-bold bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-zinc-800 hover:text-green-500 disabled:opacity-50 disabled:hover:bg-white disabled:hover:text-slate-600 transition-colors"
            >
              Trang trước
            </button>
            <span className="font-bold text-slate-700 dark:text-slate-300 bg-white dark:bg-zinc-900 px-6 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800">
              Trang {currentPage} / {totalPages}
            </span>
            <button 
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-6 py-2.5 rounded-xl font-bold bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-zinc-800 hover:text-green-500 disabled:opacity-50 disabled:hover:bg-white disabled:hover:text-slate-600 transition-colors"
            >
              Trang sau
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
