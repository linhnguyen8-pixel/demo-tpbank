import React, { useState } from 'react';
import { SavingsBook } from '../types';
import { PiggyBank, Calendar, TrendingUp, ChevronRight, Plus, CheckCircle2, ArrowUpRight, HelpCircle, AlertCircle, Info, Sparkles } from 'lucide-react';

interface SavingsBookModuleProps {
  walletBalance: number;
  savingsBooks: SavingsBook[];
  onOpenSavings: (goalName: string, amount: number, termMonths: number, rate: number, autoRenew: boolean) => void;
  onWithdrawSavings: (id: string, isEarly: boolean) => void;
  onSimulateInterest: () => void;
}

const TERM_OPTIONS = [
  { term: 1, rate: 5.5, label: '1 Tháng (5.5%/năm)' },
  { term: 3, rate: 6.0, label: '3 Tháng (6.0%/năm)' },
  { term: 6, rate: 6.8, label: '6 Tháng (6.8%/năm)' },
  { term: 12, rate: 7.5, label: '12 Tháng (7.5%/năm)' },
];

export const SavingsBookModule: React.FC<SavingsBookModuleProps> = ({
  walletBalance,
  savingsBooks,
  onOpenSavings,
  onWithdrawSavings,
  onSimulateInterest,
}) => {
  const [goalName, setGoalName] = useState<string>('');
  const [savingsAmount, setSavingsAmount] = useState<number>(2000000);
  const [selectedTerm, setSelectedTerm] = useState<number>(6); // 6 months default
  const [autoRenew, setAutoRenew] = useState<boolean>(true);
  const [showCreateForm, setShowCreateForm] = useState<boolean>(false);
  const [selectedBookDetail, setSelectedBookDetail] = useState<SavingsBook | null>(null);

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num);
  };

  const getRateForTerm = (months: number) => {
    return TERM_OPTIONS.find(o => o.term === months)?.rate || 5.0;
  };

  const handleCreateSavings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalName.trim()) {
      alert('Vui lòng nhập tên mục tiêu hoặc tên sổ tiết kiệm!');
      return;
    }
    if (savingsAmount < 1000000) {
      alert('Số tiền gửi tối thiểu là 1,000,000 VND!');
      return;
    }
    if (walletBalance < savingsAmount) {
      alert('Số dư ví khả dụng không đủ để gửi tiết kiệm!');
      return;
    }

    const rate = getRateForTerm(selectedTerm);
    onOpenSavings(goalName.trim(), savingsAmount, selectedTerm, rate, autoRenew);
    
    // Reset form states
    setGoalName('');
    setSavingsAmount(2000000);
    setShowCreateForm(false);
  };

  const handleWithdraw = (book: SavingsBook) => {
    const isEarly = true; // For simulation, we assume they can withdraw early and earn early interest
    let confirmMsg = `Bạn muốn tất toán sổ tiết kiệm "${book.goalName}" trước hạn?\n\n`;
    confirmMsg += `Gửi ban đầu: ${formatVND(book.amount)}\n`;
    confirmMsg += `Lãi tích lũy hiện tại: ${formatVND(book.accumulatedInterest)}\n`;
    confirmMsg += `Rút trước hạn sẽ nhận lại toàn bộ gốc và số lãi tích lũy này về ví S-Wallet.`;

    if (window.confirm(confirmMsg)) {
      onWithdrawSavings(book.id, isEarly);
      setSelectedBookDetail(null);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0d0517] text-white">
      {/* Header section with fast interest mock */}
      <div className="p-4 bg-gradient-to-r from-[#240e43] to-[#40136e] border-b border-purple-950/40 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-purple-950 rounded-xl border border-purple-500/20 flex items-center justify-center text-[#ea5b0c]">
            <PiggyBank className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold">Tiết Kiệm S-Savings</h2>
            <p className="text-[10px] text-purple-300 font-medium">Lãi suất tối ưu, tất toán trực tuyến</p>
          </div>
        </div>
        
        {savingsBooks.length > 0 && (
          <button
            type="button"
            onClick={onSimulateInterest}
            className="text-[10px] bg-gradient-to-r from-[#ea5b0c] to-[#ff843a] hover:from-[#ff843a] text-white px-2.5 py-1.5 rounded-xl font-bold transition-all animate-bounce flex items-center gap-1 active:scale-95"
            title="Giả lập cộng lãi"
          >
            <Sparkles className="w-3.5 h-3.5 animate-spin" /> Giả lập cộng lãi
          </button>
        )}
      </div>

      {/* Main Content scroll area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Banner with info */}
        <div className="bg-gradient-to-br from-[#3b1262]/50 to-[#120526] border border-purple-500/20 p-4 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#ea5b0c]/5 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-start gap-2.5">
            <TrendingUp className="w-4 h-4 text-[#ea5b0c] mt-0.5 shrink-0" />
            <div className="space-y-1">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Ưu đãi lãi suất vàng</h3>
              <p className="text-[11px] text-purple-300 leading-relaxed">
                Gửi tiết kiệm thông minh trực tuyến nhận thêm **0.3%/năm** so với quầy. 
                Lãi suất cao nhất lên tới <span className="text-[#ea5b0c] font-black">7.5%/năm</span>. Rút gốc linh hoạt 24/7 trực tiếp vào ví ePay.
              </p>
            </div>
          </div>
        </div>

        {/* Buttons section */}
        <div className="flex justify-between items-center">
          <span className="text-[10px] text-purple-300 uppercase tracking-widest font-black">Sổ tiết kiệm của bạn ({savingsBooks.length})</span>
          {!showCreateForm && (
            <button
              type="button"
              onClick={() => setShowCreateForm(true)}
              className="py-1 px-2.5 bg-purple-950 hover:bg-[#ea5b0c] text-[#ea5b0c] hover:text-white border border-[#ea5b0c]/20 hover:border-[#ea5b0c] rounded-xl text-[10px] font-bold transition-all flex items-center gap-1.5 active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" /> Mở Sổ Mới
            </button>
          )}
        </div>

        {/* Dynamic create form */}
        {showCreateForm ? (
          <form onSubmit={handleCreateSavings} className="bg-[#160d26] border border-purple-900/40 rounded-2xl p-4 space-y-4 animate-in slide-in-from-top-4 duration-200">
            <div className="flex justify-between items-center border-b border-purple-950 pb-2">
              <span className="text-xs font-bold text-white">Mở Sổ Tiết Kiệm Online</span>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="text-[10px] text-purple-400 hover:text-white"
              >
                Hủy
              </button>
            </div>

            {/* Goal name */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-purple-300 uppercase tracking-wider">Mục tiêu tiết kiệm</label>
              <input
                type="text"
                value={goalName}
                onChange={(e) => setGoalName(e.target.value)}
                placeholder="Ví dụ: Mua laptop mới, Quỹ du lịch..."
                className="w-full px-3 py-2 bg-purple-950/40 border border-purple-900/50 rounded-xl text-xs text-purple-100 placeholder-purple-500 font-semibold focus:outline-none focus:border-purple-500"
                required
              />
            </div>

            {/* Savings amount */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-purple-300 uppercase tracking-wider">Số tiền gửi (VND)</label>
              <input
                type="number"
                value={savingsAmount}
                onChange={(e) => setSavingsAmount(Number(e.target.value))}
                className="w-full px-3 py-2 bg-purple-950/40 border border-purple-900/50 rounded-xl text-sm font-extrabold font-mono text-white focus:outline-none focus:border-purple-500"
                required
                min="1000000"
                step="500000"
              />
              <div className="flex justify-between text-[9px] text-purple-400">
                <span>Tối thiểu: 1M VND</span>
                <span className="font-bold text-[#ea5b0c] font-mono">{formatVND(savingsAmount)}</span>
              </div>
            </div>

            {/* Term months */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-purple-300 uppercase tracking-wider">Kỳ hạn gửi & Lãi suất</label>
              <div className="grid grid-cols-2 gap-2">
                {TERM_OPTIONS.map((opt) => (
                  <button
                    key={opt.term}
                    type="button"
                    onClick={() => setSelectedTerm(opt.term)}
                    className={`py-2 px-1 border rounded-xl text-[10px] text-center font-bold font-mono transition-all ${
                      selectedTerm === opt.term
                        ? 'bg-[#ea5b0c] border-[#ea5b0c] text-white shadow-lg shadow-[#ea5b0c]/10'
                        : 'bg-purple-950/30 border-purple-900/40 text-purple-300 hover:bg-purple-950/50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Auto renew toggle */}
            <div className="flex items-center justify-between bg-purple-950/20 p-2.5 rounded-xl border border-purple-900/20 text-xs">
              <div className="flex items-center gap-2">
                <Info className="w-3.5 h-3.5 text-[#ea5b0c]" />
                <span className="text-purple-200">Tự động đáo hạn (Tái tục gốc)</span>
              </div>
              <input
                type="checkbox"
                checked={autoRenew}
                onChange={(e) => setAutoRenew(e.target.checked)}
                className="w-4 h-4 rounded text-[#ea5b0c] focus:ring-[#ea5b0c] bg-purple-950 border-purple-900"
              />
            </div>

            {/* Actions submit */}
            <button
              type="submit"
              className="w-full py-2.5 bg-gradient-to-r from-[#ea5b0c] to-[#ff843a] hover:from-[#ff843a] text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 active:scale-95 shadow-lg shadow-[#ea5b0c]/10"
            >
              <CheckCircle2 className="w-4 h-4" /> Xác nhận Mở sổ tiết kiệm
            </button>
          </form>
        ) : null}

        {/* Savings Books List */}
        <div className="space-y-3">
          {savingsBooks.length === 0 ? (
            <div className="text-center py-12 bg-purple-950/10 rounded-2xl border border-purple-950/50 flex flex-col items-center">
              <PiggyBank className="w-10 h-10 text-purple-900/50 mb-2 stroke-[1.5]" />
              <p className="text-xs text-purple-400">Bạn chưa có sổ tiết kiệm S-Savings nào.</p>
              <p className="text-[10px] text-purple-500 mt-1">Mở ngay sổ tiết kiệm tích lũy nhận lãi suất cực hấp dẫn!</p>
            </div>
          ) : (
            savingsBooks.map((book) => (
              <div
                key={book.id}
                onClick={() => setSelectedBookDetail(selectedBookDetail?.id === book.id ? null : book)}
                className="bg-[#160d26] hover:bg-purple-950/20 border border-purple-950/60 p-3 rounded-2xl transition-all relative overflow-hidden group cursor-pointer"
              >
                {/* Visual Glow */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none group-hover:bg-emerald-500/10" />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-purple-950 border border-purple-900/40 text-[#ea5b0c] flex items-center justify-center">
                      💰
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-white">{book.goalName}</h4>
                      <p className="text-[9px] text-purple-400 font-mono mt-0.5">Kỳ hạn: {book.termMonths}T • Lãi: {book.interestRate}%/năm</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs sm:text-sm font-bold font-mono text-white">{formatVND(book.amount)}</span>
                    <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded-full font-mono font-bold block mt-1 ml-auto w-max">
                      +{formatVND(book.accumulatedInterest)}
                    </span>
                  </div>
                </div>

                {/* Dropdown details panel */}
                {selectedBookDetail?.id === book.id && (
                  <div className="mt-3 pt-3 border-t border-purple-950/50 text-[11px] text-purple-300 space-y-2 animate-in fade-in duration-150">
                    <div className="flex justify-between">
                      <span>Mã sổ:</span>
                      <span className="font-mono text-white font-bold">{book.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Ngày bắt đầu gửi:</span>
                      <span className="font-mono text-white">{book.startDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tự động tái tục:</span>
                      <span className="font-bold text-white">{book.autoRenew ? 'Có (Tái tục gốc)' : 'Không (Tất toán ví)'}</span>
                    </div>
                    <div className="flex justify-between items-baseline border-t border-purple-950/30 pt-2 text-xs">
                      <span className="font-bold text-white">Tổng gốc & lãi hiện có:</span>
                      <span className="font-extrabold text-[#ea5b0c] font-mono text-sm">{formatVND(book.amount + book.accumulatedInterest)}</span>
                    </div>

                    <div className="pt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleWithdraw(book);
                        }}
                        className="flex-1 py-1.5 bg-rose-600/20 text-rose-400 border border-rose-500/20 rounded-xl text-[10px] font-bold transition-all hover:bg-rose-600 hover:text-white"
                      >
                        Tất toán (Rút về ví)
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
