import React, { useState, useRef, useEffect } from 'react';
import { X, Heart, Loader2, User, Phone, MapPin, MessageSquare, Check, CreditCard, ShieldCheck, PenTool, CheckCircle2, ChevronRight, ChevronLeft } from 'lucide-react';
import { adoptionAPI } from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import SignatureCanvas from 'react-signature-canvas';
import { motion, AnimatePresence } from 'framer-motion';

const step1Schema = z.object({
  adopterFullName: z.string().min(2, 'Họ tên quá ngắn').max(100, 'Họ tên quá dài'),
  adopterIdCard: z.string().min(9, 'CCCD/CMND phải từ 9-12 số').max(12, 'CCCD/CMND quá dài'),
  adopterPhone: z.string().min(10, 'SĐT không hợp lệ').max(15, 'SĐT không hợp lệ'),
  adopterEmail: z.string().email('Email không hợp lệ'),
  adopterAddress: z.string().min(10, 'Vui lòng nhập địa chỉ cụ thể'),
  livingConditions: z.string().min(10, 'Vui lòng mô tả chi tiết điều kiện sống'),
  financialCommitment: z.string().min(10, 'Vui lòng xác nhận khả năng tài chính'),
  message: z.string().optional()
});

const step2Schema = z.object({
  agreeToTerms: z.boolean().refine(val => val === true, 'Bạn phải đồng ý với các điều khoản')
});

export default function AdoptionModal({ isOpen, onClose, animal, onSuccess }) {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [saving, setSaving] = useState(false);

  const sigPad = useRef(null);

  // React Hook Form for Step 1
  const { register: regStep1, handleSubmit: submitStep1, formState: { errors: errStep1 }, reset: resetStep1 } = useForm({
    resolver: zodResolver(step1Schema),
    defaultValues: {
      adopterFullName: '',
      adopterIdCard: '',
      adopterPhone: '',
      adopterEmail: '',
      adopterAddress: '',
      livingConditions: '',
      financialCommitment: '',
      message: ''
    }
  });

  // Pre-fill user data when opened
  useEffect(() => {
    if (isOpen && user) {
      resetStep1({
        adopterFullName: user.fullName || '',
        adopterIdCard: '',
        adopterPhone: user.phone || '',
        adopterEmail: user.email || '',
        adopterAddress: user.address || '',
        livingConditions: '',
        financialCommitment: '',
        message: ''
      });
      setCurrentStep(1);
      if (sigPad.current) sigPad.current.clear();
      setTermsAgreed(false);
    }
  }, [isOpen, user, resetStep1]);

  const [step1Data, setStep1Data] = useState(null);
  const [termsAgreed, setTermsAgreed] = useState(false);

  if (!isOpen || !animal) return null;

  const onStep1Submit = (data) => {
    setStep1Data(data);
    setCurrentStep(2);
  };

  const handleNextStep2 = () => {
    if (!termsAgreed) {
      toast.error("Vui lòng đồng ý với các điều khoản!");
      return;
    }
    setCurrentStep(3);
  };

  const clearSignature = () => {
    if (sigPad.current) sigPad.current.clear();
  };

  const handleFinalSubmit = async () => {
    if (!sigPad.current || sigPad.current.isEmpty()) {
      toast.error('Vui lòng ký tên xác nhận!');
      return;
    }

    if (!user?.id) {
      toast.error('Vui lòng đăng nhập để nộp đơn nhận nuôi!');
      return;
    }

    setSaving(true);
    try {
      const signatureData = sigPad.current.getCanvas().toDataURL('image/png');

      const payload = {
        animal: { id: animal.id },
        user: { id: user.id },
        ...step1Data,
        signatureData: signatureData,
        status: 'SUBMITTED' // will be set by backend anyway
      };
      console.log('Sending payload:', JSON.stringify(payload).length, 'bytes');

      await adoptionAPI.create(payload);
      toast.success('Đã gửi yêu cầu nhận nuôi thành công!');
      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      console.error('Adoption submit error:', error);
      console.dir(error);
      // Hiển thị trực tiếp nội dung lỗi để debug
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error(`Lỗi: ${error.message || 'Không xác định'}. Vui lòng xem Console (F12).`);
      }
    } finally {
      setSaving(false);
    }
  };

  const steps = [
    { num: 1, title: 'Thông tin' },
    { num: 2, title: 'Cam kết' },
    { num: 3, title: 'Ký tên' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={!saving ? onClose : undefined}></div>

      <div className="relative bg-white dark:bg-zinc-900 rounded-3xl w-full max-w-4xl max-h-[95vh] h-full flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-300 overflow-hidden">

        {/* Header */}
        <div className="p-6 sm:p-8 border-b border-slate-100 dark:border-zinc-800 flex justify-between items-center bg-slate-50 dark:bg-zinc-950/50 shrink-0">
          <div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-3">
              <Heart className="text-rose-500 fill-rose-500" size={28} />
              Hồ Sơ Nhận Nuôi
            </h2>
            <p className="text-slate-500 mt-1 font-medium">Bé {animal.name} - {animal.breed}</p>
          </div>
          <button onClick={onClose} disabled={saving} className="p-2.5 bg-white dark:bg-zinc-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 shadow-sm border border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-700 rounded-xl transition-all">
            <X size={24} />
          </button>
        </div>

        {/* Stepper Progress */}
        <div className="bg-white dark:bg-zinc-900 px-8 py-6 border-b border-slate-100 dark:border-zinc-800 shrink-0">
          <div className="flex items-center justify-between relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-100 dark:bg-zinc-800 rounded-full z-0"></div>
            <div
              className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-green-500 rounded-full z-0 transition-all duration-500"
              style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
            ></div>

            {steps.map((step) => (
              <div key={step.num} className="relative z-10 flex flex-col items-center gap-2">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 shadow-sm ${currentStep === step.num
                    ? 'bg-green-500 text-white ring-4 ring-green-500/20'
                    : currentStep > step.num
                      ? 'bg-green-500 text-white'
                      : 'bg-white dark:bg-zinc-800 text-slate-400 border-2 border-slate-200 dark:border-zinc-700'
                  }`}>
                  {currentStep > step.num ? <Check size={20} /> : step.num}
                </div>
                <span className={`text-xs font-bold uppercase tracking-wider ${currentStep >= step.num ? 'text-green-600 dark:text-green-400' : 'text-slate-400'}`}>
                  {step.title}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Form Body - Scrollable */}
        <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-zinc-950 p-6 sm:p-8 custom-scrollbar">
          <AnimatePresence mode="wait">

            {/* STEP 1 */}
            {currentStep === 1 && (
              <motion.form
                key="step1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                id="step1-form"
                onSubmit={submitStep1(onStep1Submit)}
                className="space-y-6 max-w-3xl mx-auto"
              >
                <div className="bg-blue-50 dark:bg-blue-500/10 p-4 rounded-2xl flex gap-4 border border-blue-100 dark:border-blue-500/20 mb-8">
                  <ShieldCheck className="text-blue-500 shrink-0 mt-1" size={24} />
                  <div>
                    <h4 className="font-bold text-blue-800 dark:text-blue-400 text-lg">Xác thực danh tính</h4>
                    <p className="text-blue-600/80 dark:text-blue-500 text-sm mt-1">Thông tin của bạn sẽ được bảo mật tuyệt đối và chỉ dùng cho mục đích xác minh hồ sơ nhận nuôi để bảo vệ quyền lợi của thú cưng.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Họ và Tên *</label>
                    <input {...regStep1('adopterFullName')} className="w-full px-4 py-3 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-green-500 dark:text-white" placeholder="Nguyễn Văn A" />
                    {errStep1.adopterFullName && <p className="text-rose-500 text-xs font-medium">{errStep1.adopterFullName.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Số CCCD / CMND *</label>
                    <input {...regStep1('adopterIdCard')} className="w-full px-4 py-3 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-green-500 dark:text-white" placeholder="012345678912" />
                    {errStep1.adopterIdCard && <p className="text-rose-500 text-xs font-medium">{errStep1.adopterIdCard.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Số điện thoại *</label>
                    <input {...regStep1('adopterPhone')} className="w-full px-4 py-3 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-green-500 dark:text-white" placeholder="0987654321" />
                    {errStep1.adopterPhone && <p className="text-rose-500 text-xs font-medium">{errStep1.adopterPhone.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Email *</label>
                    <input {...regStep1('adopterEmail')} className="w-full px-4 py-3 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-green-500 dark:text-white" placeholder="email@example.com" />
                    {errStep1.adopterEmail && <p className="text-rose-500 text-xs font-medium">{errStep1.adopterEmail.message}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Địa chỉ hiện tại *</label>
                  <textarea {...regStep1('adopterAddress')} rows="2" className="w-full px-4 py-3 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-green-500 dark:text-white resize-none" placeholder="Nhập địa chỉ nhà cụ thể..."></textarea>
                  {errStep1.adopterAddress && <p className="text-rose-500 text-xs font-medium">{errStep1.adopterAddress.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Điều kiện sống & Môi trường *</label>
                  <textarea {...regStep1('livingConditions')} rows="3" className="w-full px-4 py-3 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-green-500 dark:text-white resize-none" placeholder="Bạn sống ở nhà đất hay chung cư? Có sân vườn không? Gia đình có ai dị ứng lông chó/mèo không?..."></textarea>
                  {errStep1.livingConditions && <p className="text-rose-500 text-xs font-medium">{errStep1.livingConditions.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Cam kết tài chính *</label>
                  <textarea {...regStep1('financialCommitment')} rows="2" className="w-full px-4 py-3 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-green-500 dark:text-white resize-none" placeholder="Bạn có sẵn sàng chi trả chi phí thức ăn, thú y (vaccine, ốm đau) cho bé không? Mức thu nhập hiện tại có ổn định không?..."></textarea>
                  {errStep1.financialCommitment && <p className="text-rose-500 text-xs font-medium">{errStep1.financialCommitment.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Lời nhắn thêm (Tùy chọn)</label>
                  <textarea {...regStep1('message')} rows="2" className="w-full px-4 py-3 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl outline-none focus:border-green-500 dark:text-white resize-none" placeholder="Kinh nghiệm nuôi thú cưng trước đây..."></textarea>
                </div>
              </motion.form>
            )}

            {/* STEP 2 */}
            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="max-w-3xl mx-auto space-y-6"
              >
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-black text-slate-800 dark:text-white mb-2">Điều Khoản & Cam Kết</h3>
                  <p className="text-slate-500">Vui lòng đọc kỹ và đồng ý với các điều khoản trước khi nhận nuôi.</p>
                </div>

                <div className="bg-white dark:bg-zinc-900 p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-zinc-800 shadow-sm space-y-6 h-96 overflow-y-auto custom-scrollbar">
                  <div className="space-y-4 text-slate-700 dark:text-slate-300 leading-relaxed">
                    <p className="font-bold text-lg text-slate-900 dark:text-white">Điều 1: Trách nhiệm chăm sóc</p>
                    <p>Tôi cam kết cung cấp nơi ở an toàn, thức ăn đầy đủ, nước sạch và sự yêu thương cho bé. Tuyệt đối không xích, nhốt bé 24/24 hoặc đánh đập bạo hành.</p>

                    <p className="font-bold text-lg text-slate-900 dark:text-white mt-6">Điều 2: Chăm sóc Y tế</p>
                    <p>Tôi cam kết đưa bé đi tiêm phòng định kỳ, tẩy giun và thăm khám thú y ngay khi bé có dấu hiệu ốm đau. Tôi sẽ chịu trách nhiệm toàn bộ chi phí y tế phát sinh.</p>

                    <p className="font-bold text-lg text-slate-900 dark:text-white mt-6">Điều 3: Không tự ý chuyển nhượng</p>
                    <p>Nếu vì lý do bất khả kháng không thể tiếp tục nuôi dưỡng, tôi cam kết sẽ liên hệ và trả lại bé cho Trạm cứu hộ PawFund. Tuyệt đối không tự ý bán, cho tặng lại hoặc vứt bỏ bé.</p>

                    <p className="font-bold text-lg text-slate-900 dark:text-white mt-6">Điều 4: Hợp tác cập nhật tình hình</p>
                    <p>Tôi đồng ý để đại diện Trạm cứu hộ theo dõi tình hình của bé qua hình ảnh, video tối thiểu 1 lần/tháng trong 6 tháng đầu tiên, hoặc tới thăm trực tiếp khi có báo trước.</p>
                  </div>
                </div>

                <label className="flex items-start gap-4 p-4 rounded-2xl cursor-pointer bg-slate-100 dark:bg-zinc-800/50 hover:bg-green-50 dark:hover:bg-green-500/10 transition-colors border border-transparent hover:border-green-200 dark:hover:border-green-500/20 group">
                  <div className="pt-1">
                    <input
                      type="checkbox"
                      className="w-6 h-6 rounded border-slate-300 text-green-500 focus:ring-green-500 focus:ring-2 cursor-pointer"
                      checked={termsAgreed}
                      onChange={(e) => setTermsAgreed(e.target.checked)}
                    />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-white text-lg group-hover:text-green-700 dark:group-hover:text-green-400 transition-colors">Tôi đã đọc và đồng ý</h4>
                    <p className="text-slate-500 text-sm mt-1">Tôi xác nhận các thông tin khai báo là sự thật và cam kết thực hiện đúng các điều khoản nêu trên.</p>
                  </div>
                </label>
              </motion.div>
            )}

            {/* STEP 3 */}
            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="max-w-2xl mx-auto flex flex-col h-full"
              >
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-blue-100 dark:bg-blue-500/20 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <PenTool size={32} />
                  </div>
                  <h3 className="text-2xl font-black text-slate-800 dark:text-white mb-2">Chữ ký xác nhận</h3>
                  <p className="text-slate-500">Vui lòng ký tên của bạn (bằng chuột hoặc cảm ứng) để hoàn tất thủ tục pháp lý. Chữ ký này sẽ được đính kèm vào Hợp đồng nhận nuôi.</p>
                </div>

                <div className="bg-white dark:bg-zinc-900 border-2 border-dashed border-slate-300 dark:border-zinc-700 rounded-3xl overflow-x-auto relative shadow-inner group transition-colors hover:border-green-400 min-h-[300px]">
                  <div className="w-[600px] h-[300px] mx-auto relative">
                    <SignatureCanvas
                      ref={sigPad}
                      penColor="black"
                      canvasProps={{ width: 600, height: 300, className: 'cursor-crosshair bg-transparent w-full h-full' }}
                    />
                    <div className="absolute top-4 right-4 pointer-events-none opacity-50 flex items-center gap-2 text-slate-400">
                      <PenTool size={16} /> Ký tại đây
                    </div>
                  </div>
                  <button
                    onClick={clearSignature}
                    className="absolute bottom-4 right-4 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-sm font-bold shadow-sm transition-colors opacity-0 group-hover:opacity-100 z-10"
                  >
                    Ký lại
                  </button>
                </div>

                <div className="mt-8 bg-amber-50 dark:bg-amber-500/10 p-4 rounded-xl border border-amber-200 dark:border-amber-500/20 flex gap-4">
                  <ShieldCheck className="text-amber-600 dark:text-amber-500 shrink-0 mt-1" size={24} />
                  <p className="text-sm text-amber-800 dark:text-amber-400 font-medium">Bằng việc ký tên và nộp đơn, bạn thừa nhận đây là chữ ký điện tử hợp lệ của mình và có giá trị ràng buộc tương đương chữ ký tay trực tiếp.</p>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-slate-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 shrink-0 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              if (currentStep === 1) onClose();
              else setCurrentStep(c => c - 1);
            }}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
          >
            {currentStep === 1 ? 'Hủy bỏ' : (
              <><ChevronLeft size={20} /> Quay lại</>
            )}
          </button>

          {currentStep === 1 && (
            <button
              type="submit"
              form="step1-form"
              className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-green-500/30 transform hover:-translate-y-1 transition-all"
            >
              Tiếp tục <ChevronRight size={20} />
            </button>
          )}

          {currentStep === 2 && (
            <button
              onClick={handleNextStep2}
              className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-green-500/30 transform hover:-translate-y-1 transition-all"
            >
              Tiếp tục <ChevronRight size={20} />
            </button>
          )}

          {currentStep === 3 && (
            <button
              onClick={handleFinalSubmit}
              disabled={saving}
              className="flex items-center gap-2 bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white px-10 py-3.5 rounded-xl font-black shadow-xl shadow-rose-500/30 transform hover:-translate-y-1 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {saving ? <Loader2 className="animate-spin" size={24} /> : <CheckCircle2 size={24} />}
              Xác Nhận Nộp Hồ Sơ
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
