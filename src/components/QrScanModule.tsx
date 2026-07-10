import React, { useState, useRef, useEffect } from 'react';
import { Camera, QrCode, ShieldCheck, ArrowRight, CheckCircle2, ChevronRight, X, AlertCircle, Sparkles, RefreshCw } from 'lucide-react';

interface QrScanModuleProps {
  walletBalance: number;
  onPayment: (amount: number, description: string, type: 'transfer' | 'withdraw' | 'deposit' | 'flight' | 'hotel' | 'receive', target?: string) => boolean;
  onReceiveMoney: (amount: number, senderName: string) => void;
  accountNumber?: string;
  customerName?: string;
}

const MOCK_BILL_PRESETS = [
  { id: 'bp-1', name: 'Highlands Coffee', amount: 45000, desc: 'Thanh toan Highlands Coffee HD #9981' },
  { id: 'bp-2', name: 'Vé Xem Phim CGV', amount: 120000, desc: 'Thanh toan CGV Cinemas Ve Xem Phim 2D' },
  { id: 'bp-3', name: 'Chuyển nhanh Napas 247 cho NGUYEN VAN B', amount: 350000, desc: 'Chuyen khoan nhanh Napas 247 sang TK 19028388481', target: 'NGUYEN VAN B' },
  { id: 'bp-4', name: 'GrabBike', amount: 18000, desc: 'Thanh toan GrabBike chuyen di HN-9981' },
  { id: 'bp-5', name: 'Hoá đơn điện EVN', amount: 850000, desc: 'Thanh toan hoa don dien sinh hoat PA180928122' }
];

export const QrScanModule: React.FC<QrScanModuleProps> = ({
  walletBalance,
  onPayment,
  onReceiveMoney,
  accountNumber = "TPB-888992120",
  customerName = "LINH NGUYEN",
}) => {
  const [activeTab, setActiveTab] = useState<'scan' | 'my-qr'>('scan');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scannedBill, setScannedBill] = useState<any | null>(null);
  const [qrAmount, setQrAmount] = useState<string>('');
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [paymentFinished, setPaymentFinished] = useState<boolean>(false);

  // Simulated scan process
  const triggerMockScan = (preset: any) => {
    setIsScanning(true);
    setScannedBill(null);
    setIsSuccess(false);
    setPaymentFinished(false);

    setTimeout(() => {
      setIsScanning(false);
      setScannedBill(preset);
    }, 1200);
  };

  const handlePayBill = () => {
    if (!scannedBill) return;
    if (walletBalance < scannedBill.amount) {
      alert('Số dư ví S-Wallet không đủ để thanh toán hóa đơn này!');
      return;
    }

    const type = scannedBill.target ? 'transfer' : 'withdraw';
    const success = onPayment(scannedBill.amount, scannedBill.desc, type, scannedBill.name);
    if (success) {
      setIsSuccess(true);
      setPaymentFinished(true);
    }
  };

  // Simulate friend scanning my QR and sending money
  const triggerMockReceive = () => {
    const amount = Number(qrAmount);
    if (!amount || amount <= 0) {
      alert('Vui lòng nhập số tiền hợp lệ để tạo mã nhận tiền QR!');
      return;
    }

    onReceiveMoney(amount, 'NGUYEN THI B (Chuyển nhanh VietQR)');
    setQrAmount('');
    alert(`Đã kích hoạt giả lập! Trong giây lát NGUYEN THI B sẽ quét mã QR của bạn và gửi ${new Intl.NumberFormat('vi-VN').format(amount)} VND.`);
  };

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num);
  };

  return (
    <div className="flex flex-col h-full bg-[#0d0517] text-white">
      {/* Sub tabs selector */}
      <div className="flex bg-[#1b0d2d]/80 border-b border-purple-950/40 p-1 shrink-0">
        <button
          type="button"
          onClick={() => {
            setActiveTab('scan');
            setScannedBill(null);
            setPaymentFinished(false);
          }}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'scan' ? 'bg-[#ea5b0c] text-white' : 'text-purple-300 hover:text-white'
          }`}
        >
          <Camera className="w-4 h-4" /> Quét mã QR
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('my-qr')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'my-qr' ? 'bg-[#ea5b0c] text-white' : 'text-purple-300 hover:text-white'
          }`}
        >
          <QrCode className="w-4 h-4" /> QR của tôi
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {activeTab === 'scan' ? (
          /* TAB 1: QR CODE SCANNER VIEW */
          <div className="space-y-4">
            {paymentFinished ? (
              /* Success billing status screen */
              <div className="bg-[#160d26] border border-green-500/30 rounded-2xl p-6 text-center space-y-4 animate-in zoom-in-95 duration-200">
                <div className="w-12 h-12 bg-green-500/10 text-green-400 border border-green-500/20 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Giao Dịch Đã Hoàn Tất!</h3>
                  <p className="text-[11px] text-purple-300 mt-1">Đã thanh toán hóa đơn bằng ví S-Wallet an toàn</p>
                </div>

                <div className="bg-purple-950/20 p-3 rounded-xl border border-purple-900/30 text-left text-xs space-y-1.5 font-sans">
                  <div className="flex justify-between">
                    <span className="text-purple-400">Đơn vị nhận:</span>
                    <span className="font-bold text-white">{scannedBill?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-purple-400">Số tiền:</span>
                    <span className="font-mono text-emerald-400 font-extrabold">{formatVND(scannedBill?.amount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-purple-400">Mã chuẩn chi:</span>
                    <span className="font-mono text-[#ea5b0c] font-bold">ARC-{Math.floor(Math.random() * 900000) + 100000}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setScannedBill(null);
                    setPaymentFinished(false);
                  }}
                  className="w-full py-2 bg-purple-950 hover:bg-[#ea5b0c] text-purple-300 hover:text-white border border-purple-800/40 rounded-xl text-xs font-bold transition-all"
                >
                  Tiếp tục quét hóa đơn khác
                </button>
              </div>
            ) : scannedBill ? (
              /* Checkout Bill details screen */
              <div className="bg-[#160d26] border border-purple-950/50 rounded-2xl p-5 space-y-4 animate-in slide-in-from-bottom-4 duration-200">
                <div className="flex justify-between items-center border-b border-purple-950/50 pb-2.5">
                  <span className="text-xs font-extrabold text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#ea5b0c]" /> Hóa Đơn Quét Được
                  </span>
                  <button
                    type="button"
                    onClick={() => setScannedBill(null)}
                    className="text-purple-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3">
                  <div>
                    <span className="text-[10px] text-purple-400 font-bold uppercase tracking-widest block">Đơn vị thụ hưởng</span>
                    <span className="text-sm font-black text-white">{scannedBill.name}</span>
                  </div>

                  <div>
                    <span className="text-[10px] text-purple-400 font-bold uppercase tracking-widest block">Nội dung thanh toán</span>
                    <span className="text-xs text-purple-200 leading-relaxed font-semibold">{scannedBill.desc}</span>
                  </div>

                  <div className="border-t border-purple-950/50 pt-2 flex justify-between items-baseline">
                    <span className="text-xs text-purple-400 font-bold">Số tiền</span>
                    <span className="text-lg font-mono font-black text-[#ea5b0c]">{formatVND(scannedBill.amount)}</span>
                  </div>
                </div>

                {/* S-Wallet Balance Info */}
                <div className="bg-[#130722] border border-purple-500/10 p-3 rounded-xl space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-purple-300 font-medium">Số dư Ví ePay khả dụng:</span>
                    <span className="font-bold font-mono text-white">{formatVND(walletBalance)}</span>
                  </div>
                  {walletBalance < scannedBill.amount && (
                    <div className="text-[10px] text-rose-400 flex items-center gap-1 mt-1">
                      <AlertCircle className="w-3.5 h-3.5" /> Số dư ví không đủ! Hãy nạp tiền vào ví.
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handlePayBill}
                  disabled={walletBalance < scannedBill.amount}
                  className="w-full py-2.5 bg-[#ea5b0c] hover:bg-[#ff7b2b] disabled:bg-purple-950/40 disabled:text-purple-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-lg active:scale-95"
                >
                  Xác nhận Thanh toán bằng một chạm OTP
                </button>
              </div>
            ) : (
              /* SCANNING CAMERA PLACEHOLDER */
              <div className="space-y-4">
                {/* Simulated Scanner Viewport */}
                <div className="relative aspect-square max-w-xs mx-auto rounded-3xl border-2 border-purple-950 overflow-hidden bg-black/60 flex flex-col items-center justify-center p-6 text-center">
                  {/* Glowing corners scan effect */}
                  <div className="absolute top-6 left-6 w-8 h-8 border-t-4 border-l-4 border-[#ea5b0c] rounded-tl-xl" />
                  <div className="absolute top-6 right-6 w-8 h-8 border-t-4 border-r-4 border-[#ea5b0c] rounded-tr-xl" />
                  <div className="absolute bottom-6 left-6 w-8 h-8 border-b-4 border-l-4 border-[#ea5b0c] rounded-bl-xl" />
                  <div className="absolute bottom-6 right-6 w-8 h-8 border-b-4 border-r-4 border-[#ea5b0c] rounded-br-xl" />

                  {isScanning ? (
                    <div className="space-y-3 animate-pulse">
                      <div className="w-12 h-12 rounded-full border-4 border-[#ea5b0c] border-t-transparent animate-spin mx-auto" />
                      <p className="text-xs text-purple-300 font-bold">Đang quét mã VietQR...</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <Camera className="w-12 h-12 text-purple-900 mx-auto stroke-[1.2]" />
                      <p className="text-xs text-purple-400 leading-relaxed font-semibold">
                        Sử dụng camera quét mã VietQR nhận diện nhanh hóa đơn, chuyển khoản nội bộ & liên ngân hàng.
                      </p>
                    </div>
                  )}

                  {/* Horizontal laser beam scrolling */}
                  {isScanning && (
                    <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#ea5b0c] to-transparent shadow-[0_0_8px_#ea5b0c] top-1/4 animate-bounce w-full" />
                  )}
                </div>

                {/* Simulated Bill Selector trigger */}
                <div className="space-y-2">
                  <h4 className="text-[10px] text-purple-300 font-black uppercase tracking-widest">Giả lập các mã QR hóa đơn thực tế:</h4>
                  <div className="grid grid-cols-1 gap-2">
                    {MOCK_BILL_PRESETS.map(preset => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => triggerMockScan(preset)}
                        className="p-2.5 bg-[#160d26] hover:bg-purple-950/20 border border-purple-950/40 rounded-xl text-xs flex justify-between items-center transition-all group"
                      >
                        <div className="text-left">
                          <span className="font-bold text-white block group-hover:text-[#ea5b0c] transition-colors">{preset.name}</span>
                          <span className="text-[10px] text-purple-400 block -mt-0.5 max-w-[200px] truncate">{preset.desc}</span>
                        </div>
                        <span className="font-mono font-bold text-amber-500 whitespace-nowrap">{formatVND(preset.amount)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* TAB 2: PERSONAL MY QR TEMPLATE VIEW */
          <div className="space-y-4">
            {/* VietQR Cardboard template mockup */}
            <div className="bg-white text-[#23153c] rounded-3xl p-6 border border-purple-500/10 shadow-2xl space-y-4 font-sans text-center relative max-w-xs mx-auto">
              <div className="flex justify-between items-center bg-[#501978] -mx-6 -mt-6 p-4 rounded-t-3xl text-white">
                <div className="flex items-center gap-1.5">
                  {/* Bank icon logo representation */}
                  <div className="w-6 h-6 rounded bg-gradient-to-tr from-white to-[#ea5b0c] flex items-center justify-center text-[10px] font-black text-purple-900">
                    TP
                  </div>
                  <span className="text-xs font-black uppercase tracking-wider">TPBank Digital</span>
                </div>
                <div className="flex items-center gap-1 text-[8px] font-extrabold bg-[#ea5b0c] px-2 py-0.5 rounded-full">
                  <Sparkles className="w-2.5 h-2.5" /> VietQR NAPAS
                </div>
              </div>

              <div>
                <span className="text-[10px] text-purple-900/60 uppercase font-black tracking-wider block">Chủ tài khoản</span>
                <span className="text-sm font-black text-purple-950 uppercase block">{customerName}</span>
                <span className="text-xs text-purple-900/60 block font-mono font-bold mt-0.5">TK: {accountNumber}</span>
              </div>

              {/* Dynamic QR block representation */}
              <div className="bg-[#fcf8ff] p-4 rounded-2xl border-2 border-dashed border-purple-300 w-44 h-44 mx-auto flex items-center justify-center relative shadow-inner">
                {/* Diagonal block pattern with custom center logo */}
                <div className="absolute inset-4 bg-[repeating-linear-gradient(45deg,#341f54_0px,#341f54_2px,transparent_2px,transparent_8px)] opacity-95" />
                <div className="absolute inset-4 bg-[repeating-linear-gradient(-45deg,#341f54_0px,#341f54_2px,transparent_2px,transparent_8px)] opacity-95" />
                
                {/* Corners for alignment */}
                <div className="absolute top-2 left-2 w-6 h-6 bg-[#341f54] border-2 border-white rounded" />
                <div className="absolute top-2 right-2 w-6 h-6 bg-[#341f54] border-2 border-white rounded" />
                <div className="absolute bottom-2 left-2 w-6 h-6 bg-[#341f54] border-2 border-white rounded" />

                {/* TPBank Center logo stamp inside QR */}
                <div className="w-10 h-10 rounded-xl bg-white border border-purple-200 shadow-md flex items-center justify-center z-10 text-[10px] font-black text-[#501978]">
                  TPBank
                </div>
              </div>

              {/* Displays custom amount if specified */}
              {qrAmount && (
                <div className="bg-purple-50 px-3 py-1.5 rounded-xl text-center">
                  <span className="text-[9px] text-purple-900/60 uppercase tracking-widest font-bold">Số tiền chỉ định</span>
                  <p className="text-sm font-extrabold text-[#ea5b0c] font-mono leading-none">{formatVND(Number(qrAmount))}</p>
                </div>
              )}

              <div className="text-[10px] text-purple-900/50 font-medium">
                Quét mã VietQR này bằng ứng dụng ngân hàng bất kỳ để chuyển khoản nhanh Napas 247 an toàn miễn phí.
              </div>
            </div>

            {/* Custom receive amount creator */}
            <div className="bg-[#160d26] border border-purple-950/40 p-4 rounded-2xl space-y-3.5 max-w-xs mx-auto">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-purple-300 uppercase tracking-wider">Cài số tiền nhận nhanh (VND)</label>
                <input
                  type="number"
                  value={qrAmount}
                  onChange={(e) => setQrAmount(e.target.value)}
                  placeholder="Nhập số tiền..."
                  className="w-full px-3 py-2 bg-purple-950/40 border border-purple-900/50 rounded-xl text-xs font-bold font-mono text-white focus:outline-none focus:border-[#ea5b0c]"
                />
              </div>

              {qrAmount && (
                <button
                  type="button"
                  onClick={triggerMockReceive}
                  className="w-full py-2 bg-gradient-to-r from-[#ea5b0c] to-[#ff843a] text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 active:scale-95 shadow-md shadow-[#ea5b0c]/10"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Giả lập bạn bè quét nhận tiền
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
