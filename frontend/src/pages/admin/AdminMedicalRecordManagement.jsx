import React, { useState, useEffect } from 'react';
import { medicalRecordAPI } from '../../services/api';
import { Activity, Search, Plus, Edit2, Trash2, Loader2, Stethoscope, Syringe, Scissors, Pill } from 'lucide-react';
import toast from 'react-hot-toast';
import MedicalRecordModal from '../../components/MedicalRecordModal';

export default function AdminMedicalRecordManagement() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentRecord, setCurrentRecord] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await medicalRecordAPI.getAll({ page: 0, size: 200 });
      setRecords(res.data.data.content || []);
    } catch (error) {
      toast.error('Lỗi khi tải danh sách hồ sơ y tế!');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setCurrentRecord(null);
    setIsModalOpen(true);
  };

  const openEditModal = (record) => {
    setCurrentRecord(record);
    setIsModalOpen(true);
  };

  const handleSave = async (data) => {
    try {
      if (currentRecord) {
        await medicalRecordAPI.update(currentRecord.id, data);
        toast.success('Cập nhật hồ sơ thành công!');
      } else {
        await medicalRecordAPI.create(data);
        toast.success('Thêm hồ sơ y tế thành công!');
      }
      fetchData();
    } catch (error) {
      toast.error('Có lỗi xảy ra khi lưu hồ sơ y tế!');
      throw error;
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa hồ sơ y tế này?')) {
      try {
        await medicalRecordAPI.delete(id);
        toast.success('Xóa hồ sơ thành công!');
        fetchData();
      } catch (error) {
        toast.error('Lỗi khi xóa!');
      }
    }
  };

  const filteredRecords = records.filter(record => {
    const matchesSearch = 
      (record.animal?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (record.diagnosis || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (record.doctorName || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'ALL' || record.recordType === filterType;

    return matchesSearch && matchesType;
  });

  const getRecordTypeIcon = (type) => {
    switch (type) {
      case 'EXAM': return <Stethoscope size={16} className="text-blue-500" />;
      case 'VACCINE': return <Syringe size={16} className="text-green-500" />;
      case 'SURGERY': return <Scissors size={16} className="text-red-500" />;
      case 'TREATMENT': return <Pill size={16} className="text-orange-500" />;
      default: return <Activity size={16} className="text-slate-500" />;
    }
  };

  const getRecordTypeName = (type) => {
    switch (type) {
      case 'EXAM': return 'Khám bệnh';
      case 'VACCINE': return 'Tiêm phòng';
      case 'SURGERY': return 'Phẫu thuật';
      case 'TREATMENT': return 'Điều trị';
      default: return type;
    }
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-3">
            <Activity className="text-teal-500" size={32} /> Y Tế & Sức Khỏe
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Quản lý sổ khám bệnh, tiêm phòng và điều trị của động vật.</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-teal-500/30 transform hover:-translate-y-1 transition-all"
        >
          <Plus size={20} />
          Thêm hồ sơ mới
        </button>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-100 dark:border-zinc-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-zinc-800 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Tìm tên thú cưng, chẩn đoán, bác sĩ..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg outline-none focus:border-teal-500 dark:text-white transition-colors"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
            {['ALL', 'EXAM', 'VACCINE', 'SURGERY', 'TREATMENT'].map(type => (
              <button 
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-4 py-2 font-bold rounded-lg text-sm transition-colors whitespace-nowrap ${
                  filterType === type 
                    ? 'bg-teal-50 dark:bg-teal-500/10 text-teal-600 dark:text-teal-400' 
                    : 'bg-slate-50 dark:bg-zinc-950 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800'
                }`}
              >
                {type === 'ALL' ? 'Tất cả' : getRecordTypeName(type)}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="animate-spin text-teal-500" size={40} />
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-zinc-950/50">
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Thú cưng</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Loại & Ngày khám</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Chẩn đoán / Chi tiết</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800">Phụ trách</th>
                  <th className="py-4 px-6 font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-zinc-800 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-10 text-center text-slate-500">Không tìm thấy hồ sơ y tế nào.</td>
                  </tr>
                ) : (
                  filteredRecords.map((record) => (
                    <tr key={record.id} className="hover:bg-slate-50 dark:hover:bg-zinc-950/50 transition-colors">
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800">
                        <p className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-zinc-800 overflow-hidden shrink-0 border border-slate-200 dark:border-zinc-700">
                            <img src={record.animal?.imageUrl || 'https://placehold.co/100x100/png?text=Pet'} alt="Pet" className="w-full h-full object-cover" />
                          </div>
                          {record.animal?.name || 'N/A'}
                        </p>
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800">
                        <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-white mb-1">
                          {getRecordTypeIcon(record.recordType)}
                          {getRecordTypeName(record.recordType)}
                        </div>
                        <div className="text-sm text-slate-500">
                          {record.recordDate}
                          {record.nextAppointment && (
                            <span className="text-orange-500 block mt-0.5">Tái khám: {record.nextAppointment}</span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800 text-sm text-slate-600 dark:text-slate-300 max-w-xs">
                        {record.diagnosis && <div className="font-semibold mb-1">Bệnh: {record.diagnosis}</div>}
                        {record.treatment && <div className="line-clamp-1 mb-0.5">PP: {record.treatment}</div>}
                        {record.medication && <div className="line-clamp-1 italic text-teal-600 dark:text-teal-400">Thuốc: {record.medication}</div>}
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800">
                        <p className="font-semibold text-slate-700 dark:text-slate-300">
                          {record.doctorName || 'N/A'}
                        </p>
                        {record.cost && (
                          <p className="text-xs font-bold text-rose-500 mt-1">
                            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(record.cost)}
                          </p>
                        )}
                      </td>
                      <td className="py-4 px-6 border-b border-slate-100 dark:border-zinc-800 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => openEditModal(record)}
                            title="Sửa"
                            className="p-2 text-slate-400 hover:text-teal-500 bg-slate-100 dark:bg-zinc-800 hover:bg-teal-50 dark:hover:bg-teal-500/10 rounded-lg transition-colors"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            onClick={() => handleDelete(record.id)}
                            title="Xóa"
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

      <MedicalRecordModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        record={currentRecord}
        onSave={handleSave}
      />
    </div>
  );
}
