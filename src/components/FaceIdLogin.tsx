import React, { useState, useEffect } from 'react';
import { Shield, Sparkles, Smartphone, ArrowRight, UserCheck, CheckCircle2 } from 'lucide-react';

interface FaceIdLoginProps {
  onLoginSuccess: () => void;
  customerName: string;
}

export const FaceIdLogin: React.FC<FaceIdLoginProps> = ({ onLoginSuccess, customerName }) => {
  const [passcode, setPasscode] = useState<string>('');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanSuccess, setScanSuccess] = useState<boolean>(false);
  const [showSplash, setShowSplash] = useState<boolean>(true);

  // Auto-dismiss splash screen after 1.5 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const handlePasscodeClick = (num: number) => {
    if (passcode.length < 6) {
      const newPasscode = passcode + num;
      setPasscode(newPasscode);
      if (newPasscode.length === 6) {
        // Simple mock login on 6 digits
        setIsScanning(true);
        setTimeout(() => {
          setScanSuccess(true);
          setTimeout(() => {
            onLoginSuccess();
          }, 800);
        }, 1200);
      }
    }
  };

  const handleBackspace = () => {
    setPasscode(prev => prev.slice(0, -1));
  };

  const triggerFaceId = () => {
    setIsScanning(true);
    setScanSuccess(false);
    // Simulate biometric scan
    setTimeout(() => {
      setScanSuccess(true);
      // Wait a bit to show success check, then login
      setTimeout(() => {
        onLoginSuccess();
      }, 1000);
    }, 2000);
  };

  if (showSplash) {
    return (
      <div className="absolute inset-0 bg-[#0c0419] flex flex-col items-center justify-center z-50 text-white animate-fade-in">
        {/* Decorative Background */}
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-[#501978]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-[#ea5b0c]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col items-center space-y-6">
          {/* Logo representation */}
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-[#501978] via-[#8e44ad] to-[#ea5b0c] p-0.5 shadow-2xl relative flex items-center justify-center">
            <div className="w-full h-full bg-[#160d26]/90 rounded-[14px] flex items-center justify-center font-black text-2xl tracking-tighter text-white">
              TPB
            </div>
            {/* Pulsing glow orange indicator */}
            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#ea5b0c] rounded-full border-2 border-[#0c0419] animate-pulse" />
          </div>

          <div className="text-center">
            <h1 className="text-xl font-black uppercase tracking-widest text-white">TPBank Mobile</h1>
            <p className="text-xs text-purple-400 font-medium tracking-wide mt-1">Vì chúng tôi hiểu bạn</p>
          </div>

          {/* Premium Loading Spinner */}
          <div className="pt-8 flex flex-col items-center">
            <div className="w-8 h-8 rounded-full border-2 border-purple-950 border-t-[#ea5b0c] animate-spin" />
            <span className="text-[10px] text-purple-500/70 uppercase tracking-widest font-bold mt-3 font-mono">BẢO MẬT SSL 256-BIT</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 bg-gradient-to-b from-[#130722] via-[#0d0517] to-[#040108] text-white flex flex-col z-40 relative overflow-hidden select-none">
      {/* Background Orbs */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-[#ea5b0c]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#501978]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Info */}
      <div className="p-6 text-center pt-10 shrink-0">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#501978] to-[#ea5b0c] mx-auto flex items-center justify-center font-black text-white text-lg shadow-lg">
          TPB
        </div>
        <h2 className="text-lg font-black tracking-tight mt-4 text-white uppercase">Chào mừng trở lại</h2>
        <p className="text-xs text-purple-300 font-medium mt-1">{customerName}</p>
      </div>

      {/* Center Passcode Dots */}
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        {isScanning ? (
          /* Biometric FaceID Scanner Box Simulation */
          <div className="flex flex-col items-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="relative w-36 h-36 border-2 border-dashed border-purple-500/30 rounded-3xl flex items-center justify-center overflow-hidden bg-purple-950/10">
              {/* Scan lasers */}
              {!scanSuccess && (
                <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#ea5b0c] to-transparent shadow-[0_0_10px_#ea5b0c] animate-bounce w-full top-1/2" />
              )}
              {scanSuccess ? (
                <div className="text-green-400 animate-in zoom-in duration-200 flex flex-col items-center">
                  <CheckCircle2 className="w-12 h-12 stroke-[2.5]" />
                  <span className="text-xs font-bold text-green-400 mt-2">Thành công</span>
                </div>
              ) : (
                <div className="text-purple-400 flex flex-col items-center animate-pulse">
                  {/* Face scanning box */}
                  <div className="w-16 h-16 rounded-full border-4 border-[#ea5b0c]/80 border-t-transparent animate-spin flex items-center justify-center">
                    <UserCheck className="w-6 h-6 text-[#ea5b0c]" />
                  </div>
                  <span className="text-[11px] font-bold text-purple-300 mt-3 font-sans">Đang nhận diện...</span>
                </div>
              )}
            </div>
            <p className="text-xs text-purple-400 text-center font-medium max-w-xs">
              Vui lòng giữ điện thoại thẳng hàng để quét Face ID bảo mật của TPBank
            </p>
          </div>
        ) : (
          /* Passcode screen */
          <div className="flex flex-col items-center space-y-6 w-full max-w-xs">
            {/* Dots representation */}
            <div className="flex gap-4 justify-center py-2">
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <div
                  key={idx}
                  className={`w-3.5 h-3.5 rounded-full border border-purple-800 transition-all ${
                    idx < passcode.length ? 'bg-[#ea5b0c] border-[#ea5b0c] scale-110 shadow-md shadow-[#ea5b0c]/30' : 'bg-purple-950/20'
                  }`}
                />
              ))}
            </div>
            <p className="text-[11px] text-purple-400 font-bold uppercase tracking-wider text-center">
              Nhập mã PIN ứng dụng (6 chữ số)
            </p>
          </div>
        )}
      </div>

      {/* Bottom Keypad Screen */}
      {!isScanning && (
        <div className="p-6 pb-10 bg-black/20 border-t border-purple-950/30 shrink-0 select-none">
          <div className="grid grid-cols-3 gap-y-4 gap-x-8 max-w-xs mx-auto text-center">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => handlePasscodeClick(num)}
                className="w-14 h-14 rounded-full bg-[#1b0d2d]/60 border border-purple-950/50 hover:bg-purple-900/20 active:bg-purple-950 flex items-center justify-center font-bold text-lg text-white transition-all active:scale-90"
              >
                {num}
              </button>
            ))}
            {/* Custom FaceID shortcut button */}
            <button
              type="button"
              onClick={triggerFaceId}
              className="w-14 h-14 rounded-full flex items-center justify-center text-[#ea5b0c] hover:bg-purple-950/30 active:scale-90 transition-all font-semibold"
              title="Sử dụng FaceID"
            >
              <Smartphone className="w-6 h-6" />
            </button>
            {/* Zero Key */}
            <button
              type="button"
              onClick={() => handlePasscodeClick(0)}
              className="w-14 h-14 rounded-full bg-[#1b0d2d]/60 border border-purple-950/50 hover:bg-purple-900/20 active:bg-purple-950 flex items-center justify-center font-bold text-lg text-white transition-all active:scale-90"
            >
              0
            </button>
            {/* Backspace Key */}
            <button
              type="button"
              onClick={handleBackspace}
              className="w-14 h-14 rounded-full flex items-center justify-center text-purple-400 hover:text-white active:scale-90 transition-all text-xs font-bold uppercase tracking-wider"
            >
              Xóa
            </button>
          </div>

          {/* Quick fast bypass for testing */}
          <div className="text-center mt-5">
            <button
              type="button"
              onClick={triggerFaceId}
              className="text-xs text-[#ea5b0c] hover:text-[#ff843a] font-bold tracking-wide transition-all border border-[#ea5b0c]/20 px-4 py-1.5 rounded-full bg-[#ea5b0c]/5 hover:bg-[#ea5b0c]/10"
            >
              ⚡ ĐĂNG NHẬP NHANH BIOMETRIC
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
