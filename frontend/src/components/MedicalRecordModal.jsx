import React, { useState, useEffect } from 'react';
import { X, Loader2, FileText, Syringe, Calendar, User, DollarSign, Activity, Stethoscope } from 'lucide-react';
import { animalAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function MedicalRecordModal({ isOpen, onClose, record, onSave }) {
  const [formData, setFormData] = useState({
    animal: { id: '' },
    recordType: 'EXAM',
    diagnosis: '',
    treatment: '',
    medication: '',
    doctorName: '',
    note: '',
    recordDate: new Date().toISOString().split('T')[0],
    nextAppointment: '',
    cost: ''
  });
  
  const [animals, setAnimals] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchAnimals();
    }
  }, [isOpen]);

  useEffect(() => {
    if (record) {
      setFormData({
        animal: { id: record.animal?.id || '' },
        recordType: record.recordType || 'EXAM',
        diagnosis: record.diagnosis || '',
        treatment: record.treatment || '',
        medication: record.medication || '',
        doctorName: record.doctorName || '',
        note: record.note || '',
        recordDate: record.recordDate || new Date().toISOString().split('T')[0],
        nextAppointment: record.nextAppointment || '',
        cost: record.cost || ''
      });
    } else {
      setFormData({
        animal: { id: animals.length > 0 ? animals[0].id : '' },
        recordType: 'EXAM',
        diagnosis: '',
        treatment: '',
        medication: '',
        doctorName: '',
        note: '',
        recordDate: new Date().toISOString().split('T')[0],
        nextAppointment: '',
        cost: ''
      });
    }
  }, [record, animals, isOpen]);

  const fetchAnimals = async () => {
    try {
      const res = await animalAPI.getAll({ page: 0, size: 500 });
      const animalData = res.data.data.content || [];
      setAnimals(animalData);
      if (!record && animalData.length > 0) {
        setFormData(prev => ({ ...prev, animal: { id: animalData[0].id } }));
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.animal.id) {
      toast.error('Vui lòng chọn thú cưng!');
      return;
    }
    if (!formData.recordDate) {
      toast.error('Vui lòng chọn ngày khám!');
      return;
    }
    setSaving(true);
    try {
      const dataToSave = { ...formData };
      if (dataToSave.cost === '') dataToSave.cost = null;
      else dataToSave.cost = parseFloat(dataToSave.cost);
      
      if (dataToSave.nextAppointment === '') dataToSave.nextAppointment = null;

      await onSave(dataToSave);
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-white dark:bg-zinc-900 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-zinc-800 flex justify-between items-center bg-slate-50 dark:bg-zinc-950/50">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Stethoscope className="text-teal-500" /> 
            {record ? 'Cập nhật Hồ Sơ Y Tế' : 'Thêm Hồ Sơ Y Tế'}
          </h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-200 dark:hover:bg-zinc-800 rounded-xl transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
          <form id="medical-form" onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <Activity size={16} /> Chọn thú cưng *
                </label>
                <select 
                  required
                  value={formData.animal.id} 
                  onChange={e => setFormData({...formData, animal: { id: e.target.value }})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-teal-500 dark:text-white transition-colors appearance-none"
                >
                  <option value="" disabled>-- Chọn thú cưng --</option>
                  {animals.map(a => (
                    <option key={a.id} value={a.id}>{a.name} ({a.species})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <FileText size={16} /> Loại hồ sơ *
                </label>
                <select 
                  required
                  value={formData.recordType} 
                  onChange={e => setFormData({...formData, recordType: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-teal-500 dark:text-white transition-colors appearance-none"
                >
                  <option value="EXAM">Khám định kỳ (EXAM)</option>
                  <option value="VACCINE">Tiêm phòng (VACCINE)</option>
                  <option value="SURGERY">Phẫu thuật (SURGERY)</option>
                  <option value="TREATMENT">Điều trị (TREATMENT)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <Calendar size={16} /> Ngày khám/thực hiện *
                </label>
                <input 
                  type="date" required
                  value={formData.recordDate} onChange={e => setFormData({...formData, recordDate: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-teal-500 dark:text-white transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <Calendar size={16} /> Hẹn tái khám (nếu có)
                </label>
                <input 
                  type="date" 
                  value={formData.nextAppointment} onChange={e => setFormData({...formData, nextAppointment: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-teal-500 dark:text-white transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <User size={16} /> Bác sĩ thực hiện
                </label>
                <input 
                  type="text" 
                  value={formData.doctorName} onChange={e => setFormData({...formData, doctorName: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-teal-500 dark:text-white transition-colors"
                  placeholder="Ví dụ: Bs. Nguyễn Văn A"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <DollarSign size={16} /> Chi phí y tế (VNĐ)
                </label>
                <input 
                  type="number" min="0" step="1000"
                  value={formData.cost} onChange={e => setFormData({...formData, cost: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-teal-500 dark:text-white transition-colors"
                  placeholder="Ví dụ: 500000"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Chẩn đoán</label>
              <textarea 
                rows="2"
                value={formData.diagnosis} onChange={e => setFormData({...formData, diagnosis: e.target.value})}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-teal-500 dark:text-white transition-colors resize-none"
                placeholder="Tình trạng hiện tại của thú cưng..."
              ></textarea>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Phương pháp điều trị</label>
              <textarea 
                rows="2"
                value={formData.treatment} onChange={e => setFormData({...formData, treatment: e.target.value})}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-teal-500 dark:text-white transition-colors resize-none"
                placeholder="Các bước đã xử lý..."
              ></textarea>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <Syringe size={16} /> Thuốc sử dụng
              </label>
              <textarea 
                rows="2"
                value={formData.medication} onChange={e => setFormData({...formData, medication: e.target.value})}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-teal-500 dark:text-white transition-colors resize-none"
                placeholder="Ví dụ: Vacxin dại, Thuốc tẩy giun..."
              ></textarea>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Ghi chú thêm</label>
              <textarea 
                rows="2"
                value={formData.note} onChange={e => setFormData({...formData, note: e.target.value})}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-teal-500 dark:text-white transition-colors resize-none"
                placeholder="Các lưu ý sau khám..."
              ></textarea>
            </div>

          </form>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-100 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950/50 flex justify-end gap-3">
          <button 
            type="button" onClick={onClose} disabled={saving}
            className="px-6 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-zinc-800 transition-colors"
          >
            Hủy
          </button>
          <button 
            type="submit" form="medical-form" disabled={saving}
            className="flex items-center gap-2 bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 text-white px-8 py-2.5 rounded-xl font-bold shadow-lg shadow-teal-500/30 transform hover:-translate-y-1 transition-all"
          >
            {saving && <Loader2 className="animate-spin" size={18} />}
            Lưu Hồ Sơ
          </button>
        </div>
      </div>
    </div>
  );
}
