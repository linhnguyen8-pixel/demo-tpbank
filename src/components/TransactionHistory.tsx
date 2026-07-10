import React, { useState } from 'react';
import { Search, Filter, ArrowDownLeft, ArrowUpRight, Plane, Hotel, Calendar, Download, Share2, Eye, ShieldCheck, X } from 'lucide-react';
import { Transaction } from '../types';

interface TransactionHistoryProps {
  transactions: Transaction[];
  onAddCustomTransaction: () => void;
}

export const TransactionHistory: React.FC<TransactionHistoryProps> = ({
  transactions,
  onAddCustomTransaction,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num);
  };

  const getIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'deposit':
        return (
          <div className="p-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl">
            <ArrowDownLeft className="w-5 h-5" />
          </div>
        );
      case 'withdraw':
        return (
          <div className="p-2 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-xl">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        );
      case 'transfer':
        return (
          <div className="p-2 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-xl">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        );
      case 'flight':
        return (
          <div className="p-2 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-xl">
            <Plane className="w-5 h-5" />
          </div>
        );
      case 'hotel':
        return (
          <div className="p-2 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-xl">
            <Hotel className="w-5 h-5" />
          </div>
        );
      case 'receive':
        return (
          <div className="p-2 bg-teal-500/10 text-teal-400 border border-teal-500/20 rounded-xl">
            <ArrowDownLeft className="w-5 h-5" />
          </div>
        );
      default:
        return (
          <div className="p-2 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-xl">
            <ShieldCheck className="w-5 h-5" />
          </div>
        );
    }
  };

  const getTypeName = (type: Transaction['type']) => {
    switch (type) {
      case 'deposit': return 'Nạp tiền vào ví';
      case 'withdraw': return 'Rút tiền ngân hàng';
      case 'transfer': return 'Chuyển tiền';
      case 'flight': return 'Thanh toán Vé máy bay';
      case 'hotel': return 'Thanh toán Khách sạn';
      case 'receive': return 'Nhận tiền';
      default: return 'Giao dịch';
    }
  };

  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = t.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.referenceCode.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (selectedType === 'all') return matchesSearch;
    if (selectedType === 'in') return matchesSearch && (t.type === 'deposit' || t.type === 'receive');
    if (selectedType === 'out') return matchesSearch && (t.type === 'withdraw' || t.type === 'transfer' || t.type === 'flight' || t.type === 'hotel');
    return matchesSearch && t.type === selectedType;
  });

  return (
    <div className="bg-[#160d26] border border-purple-950/40 rounded-2xl p-4 sm:p-6 shadow-xl">
      {/* Header section with fast manual trigger */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            Lịch sử giao dịch
          </h2>
          <p className="text-xs text-purple-400/80 mt-0.5">Lưu trữ và đồng bộ hóa thời gian thực</p>
        </div>
        <button
          id="add-custom-trans-btn"
          onClick={onAddCustomTransaction}
          className="text-xs bg-purple-950/60 hover:bg-[#ea5b0c]/10 hover:border-[#ea5b0c]/40 border border-purple-900/50 text-purple-300 hover:text-white px-3 py-1.5 rounded-xl transition-all font-semibold cursor-pointer"
        >
          + Nhận Chuyển Khoản Mock
        </button>
      </div>

      {/* Filters & Search Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-6">
        <div className="relative md:col-span-6">
          <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-purple-500" />
          <input
            id="transaction-search-input"
            type="text"
            placeholder="Tìm kiếm nội dung, mã tham chiếu..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-purple-950/30 border border-purple-900/40 rounded-xl text-xs text-purple-200 placeholder-purple-500 focus:outline-none focus:border-purple-600 transition-colors font-sans"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 md:col-span-6 no-scrollbar">
          <button
            id="filter-all-btn"
            onClick={() => setSelectedType('all')}
            className={`px-3 py-2 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all ${
              selectedType === 'all'
                ? 'bg-[#ea5b0c] text-white'
                : 'bg-purple-950/30 text-purple-300 border border-purple-900/30 hover:bg-purple-950/50'
            }`}
          >
            Tất cả
          </button>
          <button
            id="filter-in-btn"
            onClick={() => setSelectedType('in')}
            className={`px-3 py-2 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all ${
              selectedType === 'in'
                ? 'bg-emerald-600/30 text-emerald-400 border border-emerald-500/20'
                : 'bg-purple-950/30 text-purple-300 border border-purple-900/30 hover:bg-purple-950/50'
            }`}
          >
            Tiền vào
          </button>
          <button
            id="filter-out-btn"
            onClick={() => setSelectedType('out')}
            className={`px-3 py-2 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all ${
              selectedType === 'out'
                ? 'bg-rose-600/30 text-rose-400 border border-rose-500/20'
                : 'bg-purple-950/30 text-purple-300 border border-purple-900/30 hover:bg-purple-950/50'
            }`}
          >
            Tiền ra
          </button>
          <button
            id="filter-flight-btn"
            onClick={() => setSelectedType('flight')}
            className={`px-3 py-2 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all ${
              selectedType === 'flight'
                ? 'bg-indigo-600/30 text-indigo-400 border border-indigo-500/20'
                : 'bg-purple-950/30 text-purple-300 border border-purple-900/30 hover:bg-purple-950/50'
            }`}
          >
            Máy bay
          </button>
          <button
            id="filter-hotel-btn"
            onClick={() => setSelectedType('hotel')}
            className={`px-3 py-2 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all ${
              selectedType === 'hotel'
                ? 'bg-amber-600/30 text-amber-400 border border-amber-500/20'
                : 'bg-purple-950/30 text-purple-300 border border-purple-900/30 hover:bg-purple-950/50'
            }`}
          >
            Khách sạn
          </button>
        </div>
      </div>

      {/* Transactions List */}
      <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
        {filteredTransactions.length === 0 ? (
          <div className="py-12 text-center text-purple-500 text-xs">
            Không tìm thấy giao dịch nào phù hợp.
          </div>
        ) : (
          filteredTransactions.map((t) => {
            const isIncoming = t.type === 'deposit' || t.type === 'receive';
            return (
              <div
                id={`transaction-row-${t.id}`}
                key={t.id}
                onClick={() => setSelectedTransaction(t)}
                className="flex items-center justify-between p-3 bg-purple-950/15 hover:bg-purple-950/30 border border-purple-950/30 rounded-xl cursor-pointer hover:border-purple-800/20 transition-all duration-150 group"
              >
                <div className="flex items-center gap-3">
                  {getIcon(t.type)}
                  <div>
                    <h4 className="text-xs sm:text-sm font-semibold text-white group-hover:text-[#ea5b0c] transition-colors leading-tight">
                      {getTypeName(t.type)}
                    </h4>
                    <p className="text-[10px] text-purple-400/80 font-mono mt-0.5 max-w-[180px] sm:max-w-[280px] truncate">
                      {t.description}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <div className={`text-xs sm:text-sm font-bold font-mono ${isIncoming ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {isIncoming ? '+' : '-'}{formatVND(t.amount)}
                  </div>
                  <div className="text-[9px] text-purple-400/70 font-mono mt-0.5">
                    {t.timestamp}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Transaction Details Modal Receipt */}
      {selectedTransaction && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#1b0a2f] border border-purple-500/20 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="bg-[#2a1347] p-4 text-center relative">
              <button
                id="close-receipt-btn"
                onClick={() => setSelectedTransaction(null)}
                className="absolute right-3 top-3 p-1 hover:bg-purple-950 text-purple-400 hover:text-white rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="mx-auto w-12 h-12 bg-[#ea5b0c]/10 text-[#ea5b0c] border border-[#ea5b0c]/30 rounded-full flex items-center justify-center mb-2">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">TPBank e-Receipt</h3>
              <p className="text-[10px] text-purple-300 font-mono">Giao dịch đã xác thực thành công</p>
            </div>

            {/* Receipt Body */}
            <div className="p-6 space-y-4">
              <div className="text-center">
                <span className="text-[11px] text-purple-300/80">Số tiền giao dịch</span>
                <div className={`text-2xl font-extrabold font-mono mt-1 ${
                  selectedTransaction.type === 'deposit' || selectedTransaction.type === 'receive' 
                    ? 'text-emerald-400' 
                    : 'text-rose-400'
                }`}>
                  {selectedTransaction.type === 'deposit' || selectedTransaction.type === 'receive' ? '+' : '-'}
                  {formatVND(selectedTransaction.amount)}
                </div>
              </div>

              {/* Decorative dotted separator */}
              <div className="border-b-2 border-dashed border-purple-950/40 my-3" />

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-purple-400">Loại dịch vụ</span>
                  <span className="font-bold text-white">{getTypeName(selectedTransaction.type)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-400">Thời gian</span>
                  <span className="font-medium text-purple-200 font-mono">{selectedTransaction.timestamp}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-400">Mã giao dịch</span>
                  <span className="font-bold text-[#ea5b0c] font-mono">{selectedTransaction.referenceCode}</span>
                </div>
                <div className="flex justify-between items-start gap-3">
                  <span className="text-purple-400 shrink-0">Nội dung</span>
                  <span className="font-medium text-purple-100 text-right">{selectedTransaction.description}</span>
                </div>
                {selectedTransaction.sender && (
                  <div className="flex justify-between">
                    <span className="text-purple-400">Người gửi</span>
                    <span className="font-semibold text-purple-200">{selectedTransaction.sender}</span>
                  </div>
                )}
                {selectedTransaction.receiver && (
                  <div className="flex justify-between">
                    <span className="text-purple-400">Người nhận</span>
                    <span className="font-semibold text-purple-200">{selectedTransaction.receiver}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-purple-400">Trạng thái</span>
                  <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded text-[10px]">Thành công</span>
                </div>
              </div>

              {/* Secure guarantee banner */}
              <div className="bg-purple-950/30 border border-purple-900/30 p-2.5 rounded-xl flex items-center gap-2 text-[10px] text-purple-300">
                <ShieldCheck className="w-4 h-4 text-[#ea5b0c] shrink-0" />
                <span>Hóa đơn điện tử do Ngân hàng Tiên Phong phát hành. Đã được ký số bảo mật tuyệt đối.</span>
              </div>
            </div>

            {/* Modal Footer actions */}
            <div className="p-4 bg-[#130722] border-t border-purple-950/40 grid grid-cols-2 gap-2">
              <button
                id="share-receipt-btn"
                onClick={() => alert('Đã lưu biên nhận về máy!')}
                className="flex items-center justify-center gap-1.5 py-2 border border-purple-800/40 hover:bg-purple-950/40 text-purple-300 rounded-xl text-xs font-bold transition-all"
              >
                <Download className="w-4 h-4" /> Lưu ảnh
              </button>
              <button
                id="share-receipt-link-btn"
                onClick={() => alert('Đã sao chép liên kết chia sẻ biên nhận!')}
                className="flex items-center justify-center gap-1.5 py-2 bg-[#ea5b0c] hover:bg-[#ff7b2b] text-white rounded-xl text-xs font-bold transition-all"
              >
                <Share2 className="w-4 h-4" /> Chia sẻ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
