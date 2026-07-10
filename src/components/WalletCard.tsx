import React, { useState } from 'react';
import { Wallet, ArrowDownLeft, ArrowUpRight, ShieldCheck, Link2, Plus, RefreshCw, Send, HelpCircle, Smartphone } from 'lucide-react';

interface WalletCardProps {
  balance: number;
  walletLinked: boolean;
  onLinkWallet: () => void;
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
  onOpenTransfer: () => void;
  walletName?: string;
  accountNumber?: string;
}

export const WalletCard: React.FC<WalletCardProps> = ({
  balance,
  walletLinked,
  onLinkWallet,
  onOpenDeposit,
  onOpenWithdraw,
  onOpenTransfer,
  walletName = "Ví TPBank ePay",
  accountNumber = "TPB-888992120",
}) => {
  const [showBalance, setShowBalance] = useState<boolean>(true);

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num);
  };

  return (
    <div className="bg-[#1b0a2f] border border-purple-500/20 rounded-2xl overflow-hidden shadow-xl hover:shadow-purple-500/5 transition-all duration-300">
      {/* Background patterns */}
      <div className="relative p-6 bg-gradient-to-br from-[#3b1262] via-[#240e43] to-[#120526]">
        {/* Glow circle overlay */}
        <div className="absolute top-0 right-0 w-44 h-44 bg-[#ea5b0c]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />

        {/* Card Header Info */}
        <div className="relative flex justify-between items-start">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-purple-950/70 border border-purple-500/30 rounded-xl text-[#ea5b0c] shadow-inner">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-semibold text-purple-200/80 uppercase tracking-widest">{walletName}</h3>
              <p className="text-[11px] text-purple-400 font-mono mt-0.5">{accountNumber}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {walletLinked ? (
              <span className="flex items-center gap-1 text-[10px] bg-green-500/10 text-green-400 border border-green-500/20 px-2.5 py-1 rounded-full font-bold">
                <ShieldCheck className="w-3 h-3" /> Đã Bảo Mật
              </span>
            ) : (
              <button
                id="link-wallet-btn"
                onClick={onLinkWallet}
                className="flex items-center gap-1 text-[10px] bg-[#ea5b0c] hover:bg-[#ff7b2b] text-white px-2.5 py-1 rounded-full font-bold shadow-lg shadow-[#ea5b0c]/20 transition-all active:scale-95"
              >
                <Link2 className="w-3 h-3" /> Kết nối Ví
              </button>
            )}
          </div>
        </div>

        {/* Balance Display */}
        <div className="relative mt-6 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs text-purple-300 font-medium">Số dư khả dụng</span>
            <button
              id="toggle-balance-visibility"
              onClick={() => setShowBalance(!showBalance)}
              className="text-[10px] text-purple-400 hover:text-white px-1.5 py-0.5 bg-purple-950/60 rounded border border-purple-800/40 transition-colors"
            >
              {showBalance ? "Ẩn" : "Hiện"}
            </button>
          </div>
          <div className="flex items-baseline mt-1 gap-2">
            <span id="wallet-balance-amount" className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-mono">
              {showBalance ? formatVND(balance) : "****** VND"}
            </span>
            <span className="text-[10px] bg-[#ea5b0c]/20 text-[#ea5b0c] px-1.5 py-0.5 rounded font-mono font-semibold">VND</span>
          </div>
        </div>

        {/* Quick Utilities Inside Wallet */}
        <div className="grid grid-cols-2 gap-2 mt-4 bg-purple-950/30 border border-purple-900/30 p-2.5 rounded-xl text-xs text-purple-300">
          <div className="flex items-center gap-1.5">
            <Smartphone className="w-3.5 h-3.5 text-[#ea5b0c]" />
            <span className="font-medium text-purple-200">Mã QR cá nhân:</span>
            <span className="font-bold text-white ml-auto">Kích hoạt</span>
          </div>
          <div className="flex items-center gap-1.5 border-l border-purple-950 pl-3">
            <ShieldCheck className="w-3.5 h-3.5 text-green-400" />
            <span className="font-medium text-purple-200">Chuẩn PCI-DSS:</span>
            <span className="font-bold text-green-400 ml-auto">Lớp 3</span>
          </div>
        </div>
      </div>

      {/* Action Buttons with high-interaction feedback */}
      <div className="p-4 grid grid-cols-3 gap-3 bg-[#130722]">
        <button
          id="open-deposit-btn"
          onClick={onOpenDeposit}
          className="flex flex-col items-center justify-center p-2.5 bg-purple-950/40 hover:bg-[#ea5b0c]/10 hover:border-[#ea5b0c]/30 border border-purple-900/50 rounded-xl transition-all duration-200 group active:scale-95"
        >
          <div className="w-9 h-9 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 flex items-center justify-center mb-1.5 group-hover:bg-green-500/20 group-hover:scale-110 transition-all">
            <ArrowDownLeft className="w-5 h-5" />
          </div>
          <span className="text-[11px] font-bold text-purple-200 group-hover:text-[#ea5b0c] transition-colors">Nạp tiền</span>
        </button>

        <button
          id="open-withdraw-btn"
          onClick={onOpenWithdraw}
          className="flex flex-col items-center justify-center p-2.5 bg-purple-950/40 hover:bg-[#ea5b0c]/10 hover:border-[#ea5b0c]/30 border border-purple-900/50 rounded-xl transition-all duration-200 group active:scale-95"
        >
          <div className="w-9 h-9 rounded-lg bg-[#ea5b0c]/10 border border-[#ea5b0c]/20 text-[#ea5b0c] flex items-center justify-center mb-1.5 group-hover:bg-[#ea5b0c]/20 group-hover:scale-110 transition-all">
            <ArrowUpRight className="w-5 h-5" />
          </div>
          <span className="text-[11px] font-bold text-purple-200 group-hover:text-[#ea5b0c] transition-colors">Rút tiền</span>
        </button>

        <button
          id="open-transfer-btn"
          onClick={onOpenTransfer}
          className="flex flex-col items-center justify-center p-2.5 bg-purple-950/40 hover:bg-[#ea5b0c]/10 hover:border-[#ea5b0c]/30 border border-purple-900/50 rounded-xl transition-all duration-200 group active:scale-95"
        >
          <div className="w-9 h-9 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mb-1.5 group-hover:bg-blue-500/20 group-hover:scale-110 transition-all">
            <Send className="w-4 h-4" />
          </div>
          <span className="text-[11px] font-bold text-purple-200 group-hover:text-[#ea5b0c] transition-colors">Chuyển ví</span>
        </button>
      </div>
    </div>
  );
};
