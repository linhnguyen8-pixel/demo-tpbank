import React, { useState } from 'react';
import { X, Sparkles, CheckCircle2, AlertCircle, ShieldCheck, Zap, Droplet, Wifi } from 'lucide-react';

interface BillPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  walletBalance: number;
  onPayment: (amount: number, description: string, type: 'withdraw', target: string) => boolean;
}

const BILL_SERVICES = [
  { id: 'elec', name: 'Hóa Đơn Điện (EVN)', icon: <Zap className="w-4 h-4 text-amber-400" />, amount: 245000, provider: 'Tổng Công ty Điện Lực EVN' },
  { id: 'water', name: 'Hóa Đơn Nước (SAWACO)', icon: <Droplet className="w-4 h-4 text-blue-400" />, amount: 82000, provider: 'Tổng Công ty Cấp Nước Sài Gòn' },
  { id: 'net', name: 'Hóa Đơn Internet (Viettel)', icon: <Wifi className="w-4 h-4 text-rose-500" />, amount: 220000, provider: 'Tập đoàn Viễn thông Quân đội Viettel' },
];

export const BillPaymentModal: React.FC<BillPaymentModalProps> = ({
  isOpen,
  onClose,
  walletBalance,
  onPayment,
}) => {
  const [selectedService, setSelectedService] = useState<string>('elec');
  const [billCode, setBillCode] = useState<string>('PE190028132');
  const [isFetched, setIsFetched] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  if (!isOpen) return null;

  const currentService = BILL_SERVICES.find(s => s.id === selectedService) || BILL_SERVICES[0];

  const handleFetchBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!billCode.trim()) {
      alert('Vui lòng nhập mã khách hàng / mã danh bộ!');
      return;
    }
    setIsFetched(true);
  };

  const handlePayBill = () => {
    if (walletBalance < currentService.amount) {
      alert('Số dư ví khả dụng không đủ để thanh toán hóa đơn này!');
      return;
    }

    const desc = `Thanh toán hoá đơn ${currentService.name} - Mã KH: ${billCode}`;
    const success = onPayment(currentService.amount, desc, 'withdraw', currentService.provider);
    if (success) {
      setIsSuccess(true);
    }
  };

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
      <div className="bg-[#1b0a2f] border border-purple-500/20 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="p-4 bg-[#23153c] border-b border-purple-950/40 flex justify-between items-center">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#ea5b0c]" /> Thanh Toán Hóa Đơn 24/7
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 hover:bg-purple-950 text-purple-400 hover:text-white rounded-full transition-colors"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {isSuccess ? (
          /* Payment Success view */
          <div className="p-6 text-center space-y-4 animate-in zoom-in duration-200">
            <div className="w-12 h-12 bg-green-500/10 text-green-400 border border-green-500/20 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Thanh Toán Hoàn Tất!</h4>
              <p className="text-[11px] text-purple-300 mt-1">Hóa đơn của bạn đã được xóa nợ thành công trên cổng điện tử Quốc gia</p>
            </div>

            <div className="bg-purple-950/25 border border-purple-900/30 p-3 rounded-xl text-left text-xs space-y-1.5 font-sans">
              <div className="flex justify-between">
                <span className="text-purple-400">Dịch vụ:</span>
                <span className="font-semibold text-white">{currentService.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-purple-400">Mã KH:</span>
                <span className="font-mono text-white">{billCode.toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-purple-400">Số tiền:</span>
                <span className="font-mono text-emerald-400 font-extrabold">{formatVND(currentService.amount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-purple-400">Kênh thanh toán:</span>
                <span className="font-semibold text-purple-200">Ví TPBank ePay</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsFetched(false);
                setIsSuccess(false);
                onClose();
              }}
              className="w-full py-2 bg-[#ea5b0c] hover:bg-[#ff7b2b] text-white rounded-xl text-xs font-bold transition-all"
            >
              Quay lại Trang chủ
            </button>
          </div>
        ) : (
          /* Form or Checkout view */
          <div className="p-6 space-y-4">
            {!isFetched ? (
              /* Step 1: Input bill details */
              <form onSubmit={handleFetchBill} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-purple-300 uppercase tracking-wider">Chọn Loại Dịch Vụ</label>
                  <div className="grid grid-cols-3 gap-2">
                    {BILL_SERVICES.map(srv => (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() => {
                          setSelectedService(srv.id);
                          setBillCode(srv.id === 'elec' ? 'PE190028132' : srv.id === 'water' ? 'DB8819283' : 'VTT99128312');
                        }}
                        className={`p-3 border rounded-xl flex flex-col items-center justify-center gap-1 text-center transition-all ${
                          selectedService === srv.id
                            ? 'bg-[#ea5b0c] border-[#ea5b0c] text-white shadow-lg shadow-[#ea5b0c]/10'
                            : 'bg-purple-950/30 border-purple-900/40 text-purple-300 hover:bg-purple-950/50'
                        }`}
                      >
                        {srv.icon}
                        <span className="text-[9px] font-bold block mt-1 line-clamp-1">{srv.name.split(' ')[1]}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-purple-300 uppercase tracking-wider">Mã Khách Hàng / Mã danh bộ</label>
                  <input
                    type="text"
                    value={billCode}
                    onChange={(e) => setBillCode(e.target.value)}
                    placeholder="Ví dụ: PE140029312..."
                    className="w-full px-3 py-2.5 bg-purple-950/40 border border-purple-900/50 rounded-xl text-xs font-bold font-mono text-white focus:outline-none focus:border-purple-500 uppercase"
                    required
                  />
                  <span className="text-[9px] text-purple-400 block leading-normal">
                    Mã khách hàng được in trên hóa đơn giấy hàng tháng của gia đình bạn.
                  </span>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#ea5b0c] hover:bg-[#ff7b2b] text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 active:scale-95"
                >
                  Tra Cứu Hoá Đơn Nợ
                </button>
              </form>
            ) : (
              /* Step 2: Show invoice & Checkout */
              <div className="space-y-4 animate-in slide-in-from-bottom-3 duration-150">
                <div className="bg-purple-950/20 border border-purple-900/30 p-3.5 rounded-xl space-y-2 font-sans">
                  <span className="text-[10px] text-purple-400 uppercase tracking-widest font-bold">Chi tiết hóa đơn nợ</span>
                  
                  <div className="text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-purple-300">Nhà cung cấp:</span>
                      <span className="font-bold text-white text-right">{currentService.provider}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-purple-300">Mã KH:</span>
                      <span className="font-mono text-white font-bold">{billCode.toUpperCase()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-purple-300">Họ tên KH:</span>
                      <span className="font-bold text-white">LINH NGUYEN</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Kỳ hóa đơn:</span>
                      <span className="font-semibold text-purple-200">06/2026</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-baseline border-t border-purple-950/50 pt-2">
                  <span className="text-xs text-purple-400 font-bold">Tổng tiền thanh toán</span>
                  <span className="text-lg font-mono font-black text-[#ea5b0c]">{formatVND(currentService.amount)}</span>
                </div>

                {/* S-Wallet Balance Info */}
                <div className="bg-[#130722] border border-purple-500/10 p-3 rounded-xl space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-purple-300 font-medium">Số dư ví khả dụng:</span>
                    <span className="font-bold font-mono text-white">{formatVND(walletBalance)}</span>
                  </div>
                  {walletBalance < currentService.amount && (
                    <div className="text-[10px] text-rose-400 flex items-center gap-1.5 pt-1">
                      <AlertCircle className="w-3.5 h-3.5" /> Số dư ví không đủ! Hãy nạp thêm tiền.
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsFetched(false)}
                    className="flex-1 py-2 border border-purple-800/40 hover:bg-purple-950/40 text-purple-300 rounded-xl text-xs font-bold transition-all"
                  >
                    Thay đổi
                  </button>
                  <button
                    type="button"
                    onClick={handlePayBill}
                    disabled={walletBalance < currentService.amount}
                    className="flex-2 py-2 bg-[#ea5b0c] hover:bg-[#ff7b2b] disabled:bg-purple-950/60 disabled:text-purple-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-[#ea5b0c]/10 flex items-center justify-center gap-1 active:scale-95"
                  >
                    <ShieldCheck className="w-4 h-4" /> Thanh toán ngay
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
