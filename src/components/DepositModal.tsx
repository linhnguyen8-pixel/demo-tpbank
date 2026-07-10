import React, { useState } from 'react';
import { X, ArrowDownLeft, ArrowUpRight, Send, HelpCircle, CheckCircle2, CreditCard, User, AlertCircle } from 'lucide-react';

interface DepositModalProps {
  mode: 'deposit' | 'withdraw' | 'transfer' | null;
  onClose: () => void;
  onAction: (amount: number, description: string, recipientOrCard?: string) => void;
}

const QUICK_AMOUNTS = [100000, 200000, 500000, 1000000, 2000000, 5000000];

export const DepositModal: React.FC<DepositModalProps> = ({
  mode,
  onClose,
  onAction,
}) => {
  const [amount, setAmount] = useState<number>(500000);
  const [description, setDescription] = useState<string>('');
  const [recipient, setRecipient] = useState<string>('');
  const [selectedCard, setSelectedCard] = useState<string>('TPBank ATM (***7890)');

  if (!mode) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0) {
      alert('Vui lòng nhập số tiền hợp lệ lớn hơn 0!');
      return;
    }

    let defaultDesc = '';
    let target = '';

    if (mode === 'deposit') {
      defaultDesc = description || `Nạp tiền từ thẻ ${selectedCard} vào ví`;
      target = selectedCard;
    } else if (mode === 'withdraw') {
      defaultDesc = description || `Rút tiền từ ví về tài khoản liên kết`;
      target = 'Tài khoản TPBank liên kết (***1234)';
    } else if (mode === 'transfer') {
      if (!recipient.trim()) {
        alert('Vui lòng nhập số tài khoản hoặc số điện thoại người nhận!');
        return;
      }
      defaultDesc = description || `Chuyển ví S-Wallet đến tài khoản ${recipient}`;
      target = recipient;
    }

    onAction(amount, defaultDesc, target);
  };

  const getTitle = () => {
    switch (mode) {
      case 'deposit': return 'Nạp tiền vào ví ePay';
      case 'withdraw': return 'Rút tiền về ngân hàng';
      case 'transfer': return 'Chuyển tiền qua S-Wallet';
      default: return 'Giao dịch';
    }
  };

  const getButtonText = () => {
    switch (mode) {
      case 'deposit': return 'Xác nhận nạp tiền';
      case 'withdraw': return 'Xác nhận rút tiền';
      case 'transfer': return 'Xác nhận chuyển tiền';
      default: return 'Xác nhận';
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
            {mode === 'deposit' ? <ArrowDownLeft className="w-4 h-4 text-emerald-400" /> :
             mode === 'withdraw' ? <ArrowUpRight className="w-4 h-4 text-[#ea5b0c]" /> :
             <Send className="w-3.5 h-3.5 text-blue-400" />}
            {getTitle()}
          </h3>
          <button
            id="close-deposit-modal"
            onClick={onClose}
            className="p-1 hover:bg-purple-950 text-purple-400 hover:text-white rounded-full transition-colors"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Amount input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-purple-300 uppercase tracking-wider">Số tiền (VND)</label>
            <div className="relative">
              <input
                id="modal-amount-input"
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full pl-4 pr-12 py-3 bg-purple-950/40 border border-purple-900/50 rounded-xl text-lg font-extrabold font-mono text-white focus:outline-none focus:border-[#ea5b0c] text-center"
                required
                min="10000"
                step="1000"
              />
              <span className="absolute right-4 top-4 text-xs font-bold text-purple-400">VND</span>
            </div>
            <div className="text-center text-xs text-purple-300 font-bold font-mono">
              {formatVND(amount)}
            </div>
          </div>

          {/* Quick values selections */}
          <div className="grid grid-cols-3 gap-2">
            {QUICK_AMOUNTS.map((amt) => (
              <button
                id={`quick-amt-${amt}`}
                key={amt}
                type="button"
                onClick={() => setAmount(amt)}
                className={`py-1.5 border rounded-lg text-[10px] font-bold font-mono transition-all ${
                  amount === amt
                    ? 'bg-[#ea5b0c] border-[#ea5b0c] text-white'
                    : 'bg-purple-950/30 border-purple-900/40 text-purple-300 hover:bg-purple-950/60'
                }`}
              >
                {amt >= 1000000 ? `${amt / 1000000}M` : `${amt / 1000}k`}
              </button>
            ))}
          </div>

          {/* Mode specific elements */}
          {mode === 'deposit' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-purple-300 uppercase tracking-wider">Nguồn tiền nạp</label>
              <div className="relative">
                <CreditCard className="w-4 h-4 text-[#ea5b0c] absolute left-3 top-3" />
                <select
                  id="deposit-source-select"
                  value={selectedCard}
                  onChange={(e) => setSelectedCard(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 bg-purple-950/40 border border-purple-900/50 rounded-xl text-xs text-purple-200 focus:outline-none focus:border-purple-500 appearance-none font-semibold"
                >
                  <option value="TPBank ATM (***7890)" className="bg-[#1b0a2f]">TPBank Napas ATM (***7890)</option>
                  <option value="TPBank VISA Gold (***5543)" className="bg-[#1b0a2f]">TPBank VISA Gold (***5543)</option>
                  <option value="Chuyển khoản QR-Pay" className="bg-[#1b0a2f]">Mã VietQR Chuyển khoản nhanh</option>
                </select>
              </div>
            </div>
          )}

          {mode === 'transfer' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-purple-300 uppercase tracking-wider">Người nhận (Số ví / SĐT)</label>
              <div className="relative">
                <User className="w-4 h-4 text-[#ea5b0c] absolute left-3 top-3.5" />
                <input
                  id="transfer-recipient-input"
                  type="text"
                  placeholder="Nhập SĐT hoặc số ví người nhận..."
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-purple-950/40 border border-purple-900/50 rounded-xl text-xs text-purple-100 placeholder-purple-500 font-mono font-semibold focus:outline-none focus:border-purple-500"
                  required
                />
              </div>
              <div className="text-[10px] text-purple-400 bg-purple-950/30 p-2 rounded-lg border border-purple-900/30">
                Gợi ý người nhận: <span className="font-bold text-[#ea5b0c] font-mono cursor-pointer hover:underline" onClick={() => setRecipient('0912345678')}>0912345678</span> (Nguyen Van B)
              </div>
            </div>
          )}

          {/* Description */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-purple-300 uppercase tracking-wider">Nội dung (Không bắt buộc)</label>
            <input
              id="modal-desc-input"
              type="text"
              placeholder={mode === 'deposit' ? 'Nap tien ePay' : mode === 'withdraw' ? 'Rut tien mat' : 'Chuyen tien ePay'}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 bg-purple-950/40 border border-purple-900/50 rounded-xl text-xs text-purple-200 focus:outline-none focus:border-purple-500"
            />
          </div>

          {/* Submit Actions */}
          <div className="pt-2">
            <button
              id="confirm-modal-action-btn"
              type="submit"
              className="w-full py-2.5 bg-[#ea5b0c] hover:bg-[#ff7b2b] text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-[#ea5b0c]/10 flex items-center justify-center gap-1.5 active:scale-95"
            >
              <CheckCircle2 className="w-4 h-4" /> {getButtonText()}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
