import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Clock, 
  Smartphone, 
  Plane, 
  Hotel, 
  ArrowRight, 
  ShieldCheck, 
  CreditCard, 
  Sparkles, 
  Plus, 
  ExternalLink,
  ChevronRight,
  TrendingUp,
  UserCheck,
  AlertCircle,
  QrCode,
  PiggyBank,
  LogOut,
  User,
  Settings,
  HelpCircle,
  Wifi,
  Battery,
  Award,
  Zap,
  CheckCircle2,
  Lock,
  Compass,
  DollarSign,
  Maximize2,
  Minimize2,
  HeartHandshake,
  X
} from 'lucide-react';
import { Transaction, FlightBookingData, HotelBookingData, PushNotification, SavingsBook } from './types';
import { WalletCard } from './components/WalletCard';
import { TransactionHistory } from './components/TransactionHistory';
import { NotificationCenter, ToastList } from './components/NotificationCenter';
import { FlightBooking } from './components/FlightBooking';
import { HotelBooking } from './components/HotelBooking';
import { DepositModal } from './components/DepositModal';
import { FaceIdLogin } from './components/FaceIdLogin';
import { SavingsBookModule } from './components/SavingsBookModule';
import { QrScanModule } from './components/QrScanModule';
import { BillPaymentModal } from './components/BillPaymentModal';

// Static default transactions
const DEFAULT_TRANSACTIONS: Transaction[] = [
  {
    id: 'TX-001',
    type: 'deposit',
    amount: 5000000,
    description: 'Nạp tiền từ TPBank ATM (***7890)',
    timestamp: '09/07/2026 14:30',
    referenceCode: 'TPB998124213',
    status: 'success',
  },
  {
    id: 'TX-002',
    type: 'flight',
    amount: 1850000,
    description: 'Thanh toán vé máy bay VN-213 (Hà Nội -> Sài Gòn)',
    timestamp: '08/07/2026 10:15',
    referenceCode: 'TPB120938481',
    status: 'success',
  },
  {
    id: 'TX-003',
    type: 'receive',
    amount: 1500000,
    description: 'Nhận tiền từ NGUYEN VAN B qua VietQR',
    timestamp: '07/07/2026 18:45',
    referenceCode: 'TPB558190392',
    status: 'success',
    sender: 'NGUYEN VAN B',
  },
  {
    id: 'TX-004',
    type: 'hotel',
    amount: 2400000,
    description: 'Thanh toán Khách sạn Metropole Hanoi (2 đêm)',
    timestamp: '05/07/2026 12:00',
    referenceCode: 'TPB112398457',
    status: 'success',
  }
];

// Static default notifications
const DEFAULT_NOTIFICATIONS: PushNotification[] = [
  {
    id: 'NT-001',
    title: 'Giao dịch thành công',
    message: '+5,000,000 VND nạp vào ví ePay từ thẻ TPBank ATM (***7890).',
    timestamp: '09/07/2026 14:30',
    read: false,
    type: 'transaction',
  },
  {
    id: 'NT-002',
    title: 'Săn vé máy bay cực hời',
    message: 'Vé máy bay đồng giá chỉ từ 199k đã mở bán. Đặt ngay trên hệ sinh thái TPBank Webview!',
    timestamp: '09/07/2026 09:00',
    read: true,
    type: 'system',
  },
  {
    id: 'NT-003',
    title: 'Ví ePay an toàn tuyệt đối',
    message: 'Ví điện tử TPBank ePay của bạn đã được nâng cấp bảo mật sinh trắc học Face ID & chuẩn PCI-DSS.',
    timestamp: '05/07/2026 08:00',
    read: true,
    type: 'system',
  }
];

// Static default savings books
const DEFAULT_SAVINGS: SavingsBook[] = [
  {
    id: 'SAV-101',
    goalName: 'Tích luỹ mua iPhone 18 Pro',
    amount: 5000000,
    termMonths: 6,
    interestRate: 6.8,
    startDate: '01/07/2026',
    accumulatedInterest: 125000,
    autoRenew: true
  }
];

// Web Audio API Synth Notification Sound
const playChime = () => {
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    // Warm TPBank welcome chime
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
    oscillator.frequency.setValueAtTime(880, audioCtx.currentTime + 0.12); // A5
    
    gainNode.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.45);
    
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.45);
  } catch (err) {
    console.log('Audio feedback not available:', err);
  }
};

export default function App() {
  // Biometric Login State
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    const saved = localStorage.getItem('tpbank_logged_in');
    return saved === 'true';
  });

  // Balance state
  const [balance, setBalance] = useState<number>(() => {
    const saved = localStorage.getItem('tpbank_wallet_balance');
    return saved ? Number(saved) : 8750000;
  });

  // Account level VIP state
  const [vipLevel, setVipLevel] = useState<'Standard' | 'Gold VIP'>(() => {
    const saved = localStorage.getItem('tpbank_vip_level');
    return (saved as 'Standard' | 'Gold VIP') || 'Gold VIP';
  });

  // Wallet link state
  const [walletLinked, setWalletLinked] = useState<boolean>(true);

  // Transactions state
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('tpbank_transactions');
    return saved ? JSON.parse(saved) : DEFAULT_TRANSACTIONS;
  });

  // Notifications state
  const [notifications, setNotifications] = useState<PushNotification[]>(() => {
    const saved = localStorage.getItem('tpbank_notifications');
    return saved ? JSON.parse(saved) : DEFAULT_NOTIFICATIONS;
  });

  // Savings State
  const [savingsBooks, setSavingsBooks] = useState<SavingsBook[]>(() => {
    const saved = localStorage.getItem('tpbank_savings_books');
    return saved ? JSON.parse(saved) : DEFAULT_SAVINGS;
  });

  // Toast notifications active queue
  const [toasts, setToasts] = useState<Array<{ id: string; title: string; message: string; type: 'success' | 'info' | 'warning' }>>([]);

  // Active view inside app mockup (can switch to Flight Booking or Hotel Booking seamlessly)
  const [activeView, setActiveView] = useState<'dashboard' | 'flight' | 'hotel'>('dashboard');

  // Interactive bill payment modal state
  const [isBillOpen, setIsBillOpen] = useState<boolean>(false);

  // Active navigation tab inside mobile layout: 'home' | 'history' | 'scan' | 'savings' | 'settings'
  const [activeTab, setActiveTab] = useState<'home' | 'history' | 'scan' | 'savings' | 'settings'>('home');

  // Modals controller: 'deposit' | 'withdraw' | 'transfer' | null
  const [activeModal, setActiveModal] = useState<'deposit' | 'withdraw' | 'transfer' | null>(null);

  // System notifications sidebar drawer open (desktop layout) or integrated mobile overlay
  const [isNotificationOpen, setIsNotificationOpen] = useState<boolean>(false);

  // Time state for top phone status clock
  const [currentTime, setCurrentTime] = useState<string>('');

  // Device mockup view control: 'phone' | 'full'
  const [deviceMode, setDeviceMode] = useState<'phone' | 'full'>('phone');

  // Floating iOS/Android Banner state for simulated OTT Push
  const [activePush, setActivePush] = useState<{ id: string; title: string; message: string; timestamp: string } | null>(null);

  // Selected card carousel index
  const [cardIndex, setCardIndex] = useState<number>(0);

  // Dynamic receipt detail modal
  const [selectedReceiptTx, setSelectedReceiptTx] = useState<Transaction | null>(null);

  // Save states to local storage
  useEffect(() => {
    localStorage.setItem('tpbank_logged_in', isLoggedIn.toString());
  }, [isLoggedIn]);

  useEffect(() => {
    localStorage.setItem('tpbank_wallet_balance', balance.toString());
  }, [balance]);

  useEffect(() => {
    localStorage.setItem('tpbank_vip_level', vipLevel);
  }, [vipLevel]);

  useEffect(() => {
    localStorage.setItem('tpbank_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('tpbank_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('tpbank_savings_books', JSON.stringify(savingsBooks));
  }, [savingsBooks]);

  // Update dynamic clock for phone status bar
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Background random simulator - trigger a mock incoming transaction every 90 seconds
  useEffect(() => {
    const triggerRandomReceive = () => {
      if (!isLoggedIn) return; // Only notify if user logged in
      const amount = [100000, 200000, 500000, 1000000, 2000000][Math.floor(Math.random() * 5)];
      const senders = ['NGUYEN PHI THUONG', 'TRAN MINH CHAU', 'PHAM HONG QUAN', 'TIEN PHONG AGENT', 'VIETQR MERCHANT'];
      const sender = senders[Math.floor(Math.random() * senders.length)];
      
      handleSimulatedIncomingPayment(amount, sender);
    };

    const timer = setInterval(triggerRandomReceive, 90000);
    return () => clearInterval(timer);
  }, [isLoggedIn]);

  // Trigger simulated payment
  const handleSimulatedIncomingPayment = (amount: number, sender: string) => {
    const referenceCode = `TPB${Math.floor(Math.random() * 900000000) + 100000000}`;
    const now = new Date();
    const dateStr = now.toLocaleDateString('vi-VN') + ' ' + now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

    // Update balance
    setBalance(prev => prev + amount);

    // Create transaction
    const newTx: Transaction = {
      id: `TX-${Date.now()}`,
      type: 'receive',
      amount: amount,
      description: `Nhận VietQR từ ${sender}`,
      timestamp: dateStr,
      referenceCode: referenceCode,
      status: 'success',
      sender: sender,
    };
    setTransactions(prev => [newTx, ...prev]);

    // Create notification
    const newNotif: PushNotification = {
      id: `NT-${Date.now()}`,
      title: 'Biến động số dư 🔔',
      message: `+${new Intl.NumberFormat('vi-VN').format(amount)} VND từ ${sender}. Giao dịch: ${referenceCode}`,
      timestamp: dateStr,
      read: false,
      type: 'transaction',
    };
    setNotifications(prev => [newNotif, ...prev]);

    // Trigger OTT Push Banner
    triggerPushBanner('Biến động số dư', `+${new Intl.NumberFormat('vi-VN').format(amount)}đ từ ${sender}. GD: ${referenceCode}`);
  };

  // Trigger floating phone OTT banner
  const triggerPushBanner = (title: string, message: string) => {
    playChime();
    const id = `PUSH-${Date.now()}`;
    const now = new Date();
    const timeStr = now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    
    setActivePush({ id, title, message, timestamp: timeStr });

    // Auto-clear banner after 5.5s
    setTimeout(() => {
      setActivePush(prev => prev?.id === id ? null : prev);
    }, 5500);
  };

  // Shared Helper to trigger toasts & notifications manually
  const triggerCustomNotification = (title: string, message: string, type: 'transaction' | 'booking' | 'system') => {
    const now = new Date();
    const dateStr = now.toLocaleDateString('vi-VN') + ' ' + now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    const id = `NT-${Date.now()}`;

    setNotifications(prev => [
      { id, title, message, timestamp: dateStr, read: false, type },
      ...prev
    ]);

    triggerPushBanner(title, message);
  };

  // Deposit/Withdrawal/Transfer handler
  const handleModalAction = (amount: number, description: string, targetOrCard?: string) => {
    if (!activeModal) return;

    const now = new Date();
    const dateStr = now.toLocaleDateString('vi-VN') + ' ' + now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    const referenceCode = `TPB${Math.floor(Math.random() * 900000000) + 100000000}`;

    if (activeModal === 'withdraw' && balance < amount) {
      alert('Số dư ví không đủ để thực hiện rút tiền!');
      return;
    }
    if (activeModal === 'transfer' && balance < amount) {
      alert('Số dư ví không đủ để thực hiện chuyển tiền!');
      return;
    }

    // Process balances
    if (activeModal === 'deposit') {
      setBalance(prev => prev + amount);
    } else {
      setBalance(prev => prev - amount);
    }

    // Create transaction log
    const newTx: Transaction = {
      id: `TX-${Date.now()}`,
      type: activeModal,
      amount: amount,
      description: description,
      timestamp: dateStr,
      referenceCode: referenceCode,
      status: 'success',
      sender: activeModal === 'transfer' ? 'Ví ePay của bạn' : undefined,
      receiver: activeModal === 'transfer' ? targetOrCard : undefined,
    };
    setTransactions(prev => [newTx, ...prev]);

    // Create notifications
    let notifTitle = '';
    let notifMsg = '';
    const formatAmount = new Intl.NumberFormat('vi-VN').format(amount);

    if (activeModal === 'deposit') {
      notifTitle = 'Nạp tiền thành công';
      notifMsg = `+${formatAmount} VND từ thẻ ${targetOrCard || 'liên kết'} vào ví ePay. GD: ${referenceCode}`;
    } else if (activeModal === 'withdraw') {
      notifTitle = 'Rút tiền thành công';
      notifMsg = `-${formatAmount} VND về ngân hàng liên kết tài khoản. GD: ${referenceCode}`;
    } else if (activeModal === 'transfer') {
      notifTitle = 'Chuyển tiền thành công';
      notifMsg = `-${formatAmount} VND tới ví ${targetOrCard || 'người nhận'}. Nội dung: ${description}`;
    }

    triggerCustomNotification(notifTitle, notifMsg, 'transaction');
    setActiveModal(null);
  };

  // Payment proxy for booking flight or hotel
  const handleBookingPayment = (amount: number, description: string, type: 'flight' | 'hotel', metadata: any): boolean => {
    if (balance < amount) {
      alert('Số dư tài khoản ví điện tử S-Wallet không đủ. Vui lòng nạp thêm tiền!');
      return false;
    }

    const now = new Date();
    const dateStr = now.toLocaleDateString('vi-VN') + ' ' + now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    const referenceCode = `TPB${Math.floor(Math.random() * 900000000) + 100000000}`;

    // Deduct balance
    setBalance(prev => prev - amount);

    // Add to transaction log
    const newTx: Transaction = {
      id: `TX-${Date.now()}`,
      type: type,
      amount: amount,
      description: description,
      timestamp: dateStr,
      referenceCode: referenceCode,
      status: 'success',
    };
    setTransactions(prev => [newTx, ...prev]);

    // Send notifications
    const formatAmount = new Intl.NumberFormat('vi-VN').format(amount);
    const serviceName = type === 'flight' ? 'Vé máy bay' : 'Khách sạn';
    const title = `Đặt thành công ${serviceName}`;
    const msg = `Đã thanh toán ${formatAmount}đ bằng S-Wallet. Mã đặt chỗ: ${metadata.flightNumber || metadata.id || referenceCode}`;

    triggerCustomNotification(title, msg, 'booking');
    return true;
  };

  // Manual fast trigger receipt for mock-testing from Sandbox panel
  const handleManualSandboxReceive = () => {
    const amount = [500000, 1000000, 2000000, 5000000][Math.floor(Math.random() * 4)];
    handleSimulatedIncomingPayment(amount, 'SANDBOX TEST VIP');
  };

  // Reset Sandbox back to defaults
  const handleResetSandbox = () => {
    if (window.confirm('Bạn có chắc chắn muốn khôi phục toàn bộ cài đặt ứng dụng về ban đầu không?')) {
      localStorage.clear();
      setBalance(8750000);
      setTransactions(DEFAULT_TRANSACTIONS);
      setNotifications(DEFAULT_NOTIFICATIONS);
      setSavingsBooks(DEFAULT_SAVINGS);
      setVipLevel('Gold VIP');
      setWalletLinked(true);
      setActiveTab('home');
      setActiveView('dashboard');
      alert('Đã khôi phục trạng thái ban đầu thành công!');
    }
  };

  // Savings Book Handlers
  const handleOpenSavings = (goal: string, amount: number, term: number, rate: number, auto: boolean) => {
    const now = new Date();
    const dateStr = now.toLocaleDateString('vi-VN');
    const newBook: SavingsBook = {
      id: `SAV-${Math.floor(Math.random() * 900) + 100}`,
      goalName: goal,
      amount: amount,
      termMonths: term,
      interestRate: rate,
      startDate: dateStr,
      accumulatedInterest: 0,
      autoRenew: auto
    };

    // Deduct main wallet balance
    setBalance(prev => prev - amount);
    // Add savings book
    setSavingsBooks(prev => [newBook, ...prev]);

    // Create transaction log
    const referenceCode = `TPB${Math.floor(Math.random() * 900000000) + 100000000}`;
    const dateStrTime = now.toLocaleDateString('vi-VN') + ' ' + now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    const newTx: Transaction = {
      id: `TX-${Date.now()}`,
      type: 'withdraw',
      amount: amount,
      description: `Mở sổ tiết kiệm Online S-Savings: "${goal}"`,
      timestamp: dateStrTime,
      referenceCode: referenceCode,
      status: 'success',
    };
    setTransactions(prev => [newTx, ...prev]);

    triggerCustomNotification(
      'Mở sổ tiết kiệm thành công',
      `Đã chuyển ${new Intl.NumberFormat('vi-VN').format(amount)} VND vào sổ S-Savings "${goal}". Kỳ hạn ${term} tháng.`,
      'booking'
    );
  };

  const handleWithdrawSavings = (id: string, isEarly: boolean) => {
    const book = savingsBooks.find(b => b.id === id);
    if (!book) return;

    const totalPayout = book.amount + book.accumulatedInterest;
    
    // Add back to wallet balance
    setBalance(prev => prev + totalPayout);
    // Remove savings book
    setSavingsBooks(prev => prev.filter(b => b.id !== id));

    // Log transaction
    const now = new Date();
    const dateStrTime = now.toLocaleDateString('vi-VN') + ' ' + now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    const referenceCode = `TPB${Math.floor(Math.random() * 900000000) + 100000000}`;
    
    const newTx: Transaction = {
      id: `TX-${Date.now()}`,
      type: 'receive',
      amount: totalPayout,
      description: `Tất toán sổ S-Savings "${book.goalName}" về ví`,
      timestamp: dateStrTime,
      referenceCode: referenceCode,
      status: 'success',
      sender: 'Cổng Tiết kiệm S-Savings'
    };
    setTransactions(prev => [newTx, ...prev]);

    triggerCustomNotification(
      'Tất toán sổ tiết kiệm',
      `Đã nhận ${new Intl.NumberFormat('vi-VN').format(totalPayout)}đ (Gốc + Lãi) từ sổ "${book.goalName}" hoàn trả về ví ePay.`,
      'transaction'
    );
  };

  const handleSimulateSavingsInterest = () => {
    // Increment interest of all books by a random daily interest amount based on rate
    setSavingsBooks(prev => prev.map(book => {
      // daily interest = amount * (rate / 100) / 365
      const dailyInterest = Math.round(book.amount * (book.interestRate / 100) / 365);
      // Fast-forward simulation: add 30 days of interest for fun visual feedback
      const simulatedGain = dailyInterest * 30;
      
      return {
        ...book,
        accumulatedInterest: book.accumulatedInterest + simulatedGain
      };
    }));

    // Trigger toast alert
    triggerPushBanner('Cộng lãi S-Savings 📈', 'Lãi sinh hoạt hàng tháng đã được tự động cập nhật vào các Sổ tiết kiệm của bạn.');
  };

  // Global helper states
  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num);
  };

  return (
    <div className="min-h-screen bg-[#080312] text-white flex flex-col md:flex-row font-sans select-none antialiased relative">
      
      {/* 1. LEFT SIDEBAR: DEVELOPER WORKSPACE & BANNER INFO (Only visible on large viewports) */}
      <aside className="hidden lg:flex w-96 bg-[#110722]/80 border-r border-purple-950/40 p-6 flex-col justify-between overflow-y-auto shrink-0 select-none">
        <div className="space-y-6">
          {/* Workspace Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#501978] via-[#ea5b0c] to-[#ffa45a] flex items-center justify-center font-black text-white text-base shadow-lg shadow-purple-500/10">
              TPB
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-black uppercase tracking-wider text-white">TPBank Portal</span>
                <span className="text-[9px] font-bold text-amber-400 bg-amber-950/50 px-1 rounded border border-amber-800/20">DEV</span>
              </div>
              <p className="text-[10px] text-purple-400 font-medium">Bảng điều khiển Sandbox v3.5</p>
            </div>
          </div>

          <div className="border-t border-purple-950/40 my-3" />

          {/* Sandbox Controls Card */}
          <div className="bg-[#190d30]/60 border border-purple-950 p-4 rounded-2xl space-y-3">
            <h4 className="text-[10px] text-purple-300 font-black uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#ea5b0c]" /> Công cụ giả lập Sandbox
            </h4>
            
            <p className="text-[11px] text-purple-400 leading-normal">
              Sử dụng các phím tắt bên dưới để nhanh chóng kiểm tra hoạt động nạp/rút, gửi tiết kiệm, và hiển thị thông báo đẩy mượt mà.
            </p>

            <div className="space-y-2 pt-1.5">
              <button
                type="button"
                onClick={handleManualSandboxReceive}
                className="w-full text-left p-2 bg-purple-950/50 hover:bg-[#ea5b0c]/10 hover:border-[#ea5b0c]/40 border border-purple-900/40 text-[11px] font-bold rounded-xl flex items-center justify-between text-purple-200 hover:text-white transition-all"
              >
                <span>Sản sinh Tiền nạp (+2Mđ)</span>
                <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-1.5 rounded">VietQR GD</span>
              </button>

              <button
                type="button"
                onClick={handleSimulateSavingsInterest}
                className="w-full text-left p-2 bg-purple-950/50 hover:bg-[#ea5b0c]/10 hover:border-[#ea5b0c]/40 border border-purple-900/40 text-[11px] font-bold rounded-xl flex items-center justify-between text-purple-200 hover:text-white transition-all"
              >
                <span>Cộng dồn Lãi Tiết kiệm</span>
                <span className="text-[9px] bg-blue-500/10 text-blue-400 px-1.5 rounded">S-Savings</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsLoggedIn(false);
                  triggerPushBanner('Bảo mật ứng dụng', 'Phiên làm việc đã kết thúc. Vui lòng FaceID đăng nhập lại.');
                }}
                className="w-full text-left p-2 bg-purple-950/50 hover:bg-rose-950/20 hover:border-rose-900/40 border border-purple-900/40 text-[11px] font-bold rounded-xl flex items-center justify-between text-purple-200 hover:text-rose-400 transition-all"
              >
                <span>Mô phỏng Khóa FaceID (Lock)</span>
                <span className="text-[9px] text-rose-400"><Lock className="w-3 h-3 inline" /></span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setVipLevel(prev => prev === 'Gold VIP' ? 'Standard' : 'Gold VIP');
                  triggerPushBanner('Thành viên VIP', `Đã cập nhật hạng khách hàng thành ${vipLevel === 'Gold VIP' ? 'Tiêu chuẩn' : 'Gold VIP'}.`);
                }}
                className="w-full text-left p-2 bg-purple-950/50 hover:bg-purple-900 border border-purple-900/40 text-[11px] font-bold rounded-xl flex items-center justify-between text-purple-200 hover:text-white transition-all"
              >
                <span>Đổi Hạng VIP/Thường</span>
                <span className="text-[9px] text-amber-400"><Award className="w-3.5 h-3.5 inline" /></span>
              </button>

              <button
                type="button"
                onClick={handleResetSandbox}
                className="w-full text-left p-2 bg-purple-950/10 hover:bg-red-950/30 border border-purple-950 text-[11px] font-bold rounded-xl flex items-center justify-between text-red-400/80 hover:text-red-400 transition-all"
              >
                <span>Khôi phục Cài đặt gốc</span>
                <span className="text-[9px] opacity-75">Reset All</span>
              </button>
            </div>
          </div>

          {/* Core Specs info block */}
          <div className="bg-purple-950/10 p-4 rounded-2xl border border-purple-950 text-[11px] space-y-2 text-purple-400 font-medium">
            <div className="flex justify-between">
              <span>Nền tảng:</span>
              <span className="text-white font-bold">Vite + React 19 SPA</span>
            </div>
            <div className="flex justify-between">
              <span>Đồng bộ:</span>
              <span className="text-white font-bold font-mono">localStorage</span>
            </div>
            <div className="flex justify-between">
              <span>An toàn:</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> PCI-DSS Lớp 3
              </span>
            </div>
          </div>
        </div>

        {/* Footer Brand */}
        <div className="text-[10px] text-purple-600/80 leading-relaxed pt-6">
          <p className="font-bold text-purple-400">TPBank ePay Fintech Webview App</p>
          <p className="mt-1">© 2026 Tien Phong Commercial Joint Stock Bank. Bảo lưu mọi quyền.</p>
        </div>
      </aside>

      {/* 2. CENTER ZONE: IMMERSIVE DEVICE CHASSIS FRAME OR RESPONSIVE SCREEN WRAPPER */}
      <main className="flex-1 flex flex-col items-center justify-center p-0 md:p-6 bg-radial from-[#150a29] to-[#05020c] relative min-h-screen">
        
        {/* Responsive layout toggle for desktops */}
        <div className="hidden md:flex absolute top-4 right-4 z-40 gap-2">
          <button
            type="button"
            onClick={() => setDeviceMode(deviceMode === 'phone' ? 'full' : 'phone')}
            className="px-3.5 py-2 bg-[#1b0d2d]/80 border border-purple-950 text-xs font-bold text-purple-300 hover:text-white hover:border-purple-700/50 rounded-xl flex items-center gap-1.5 transition-all active:scale-95 shadow-md backdrop-blur-md"
            title="Đổi chế độ xem"
          >
            {deviceMode === 'phone' ? (
              <>
                <Maximize2 className="w-3.5 h-3.5" /> Xem Toàn Màn Hình
              </>
            ) : (
              <>
                <Minimize2 className="w-3.5 h-3.5" /> Khung Giả Lập Mobile
              </>
            )}
          </button>
        </div>

        {/* Outer Phone Mockup frame (Only renders when deviceMode is 'phone' and screen is medium+) */}
        <div className={`transition-all duration-300 ${
          deviceMode === 'phone' 
            ? 'relative w-full max-w-[390px] h-full max-h-[844px] md:aspect-[9/19.5] border-[10px] md:border-[12px] border-[#221c33] rounded-[48px] shadow-[0_0_80px_rgba(80,25,120,0.18)] bg-[#0c0419] flex flex-col overflow-hidden relative' 
            : 'w-full min-h-screen md:h-[95vh] md:max-w-6xl md:rounded-3xl md:border md:border-purple-950/60 md:shadow-2xl flex flex-col overflow-hidden relative bg-[#0c0419]'
        }`}>
          
          {/* Smartphone physical dynamic island / notch (Only in Phone mode) */}
          {deviceMode === 'phone' && (
            <div className="hidden md:block absolute top-3 left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-full z-50 flex items-center justify-center">
              {/* Dynamic camera / proximity sensor dot */}
              <div className="absolute right-4 w-2 h-2 rounded-full bg-[#111] border border-gray-900" />
            </div>
          )}

          {/* Internal Mobile Screen wrapper */}
          <div className="absolute inset-0 flex flex-col overflow-hidden relative">
            
            {/* 2.1 FACEID LOGIN SHIELD */}
            {!isLoggedIn ? (
              <FaceIdLogin 
                customerName={vipLevel === 'Gold VIP' ? "NGUYEN VAN A (GOLD VIP)" : "NGUYEN VAN A"} 
                onLoginSuccess={() => {
                  setIsLoggedIn(true);
                  triggerPushBanner('TPBank Mobile 🔒', 'Đăng nhập sinh trắc học Face ID thành công. Xin chào!');
                }} 
              />
            ) : (
              /* LOGGED IN SYSTEM SHELL */
              <>
                {/* 2.1.1 DYNAMIC TOP MOBILE STATUS BAR */}
                <div className="h-10 bg-[#160d2d] border-b border-purple-950/20 px-6 pt-3 flex justify-between items-center text-xs text-purple-300 select-none shrink-0 z-30 font-sans font-semibold">
                  <span className="font-mono text-[11px] tracking-tight">{currentTime || '14:30'}</span>
                  <div className="flex items-center gap-1.5 text-[10px]">
                    <span className="text-[9px] font-black font-mono tracking-widest text-[#ea5b0c]">5G</span>
                    <Wifi className="w-3.5 h-3.5" />
                    <Battery className="w-4 h-4 text-emerald-400 rotate-0" />
                    <span className="text-[9px] font-mono -ml-0.5">98%</span>
                  </div>
                </div>

                {/* 2.1.2 INTERNAL NAVIGATION ROUTER SWITCH */}
                <div className="flex-1 overflow-y-auto relative pb-20 bg-[#0d0517]">
                  
                  {/* TAB 1: HOME PORTAL PAGE */}
                  {activeTab === 'home' && (
                    <div className="p-4 space-y-4 animate-in fade-in duration-150">
                      {/* Brand Greeting Header */}
                      <div className="flex justify-between items-center pt-2">
                        <div className="flex items-center gap-2">
                          <div className="relative w-8 h-8 rounded-full bg-gradient-to-tr from-[#ea5b0c] to-[#ff914d] flex items-center justify-center font-black text-xs text-white">
                            A
                            <span className="absolute bottom-0 right-0 w-2 h-2 bg-emerald-500 rounded-full border border-purple-950" />
                          </div>
                          <div>
                            <p className="text-[9px] text-purple-400 font-bold uppercase tracking-widest">KHÁCH HÀNG CHỮ TÍN</p>
                            <h3 className="text-xs sm:text-sm font-black text-white flex items-center gap-1">
                              Nguyễn Văn A {vipLevel === 'Gold VIP' && <Award className="w-3.5 h-3.5 text-amber-400 fill-amber-400 inline" />}
                            </h3>
                          </div>
                        </div>

                        {/* Top quick alert bell */}
                        <button
                          type="button"
                          onClick={() => setIsNotificationOpen(true)}
                          className="p-1.5 hover:bg-purple-900/30 text-purple-400 hover:text-white rounded-xl border border-purple-950 relative"
                        >
                          <Bell className="w-4 h-4" />
                          {notifications.some(n => !n.read) && (
                            <span className="absolute top-1 right-1 w-2 h-2 bg-[#ea5b0c] rounded-full animate-pulse" />
                          )}
                        </button>
                      </div>

                      {/* SWIPEABLE CARD CAROUSEL (TPBank Credit Card vs ePay S-Wallet Card) */}
                      <div className="relative w-full aspect-[1.65/1] rounded-2xl overflow-hidden shadow-xl shadow-[#0c0419]/50 select-none">
                        {cardIndex === 0 ? (
                          /* CARD A: TPBank Visa Platinum */
                          <div className="absolute inset-0 bg-gradient-to-tr from-[#501978] via-[#240e43] to-[#ea5b0c]/80 p-5 flex flex-col justify-between text-white transition-all duration-300">
                            {/* Gold lines overlay */}
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl pointer-events-none" />
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="text-[10px] text-purple-200/80 uppercase font-black tracking-widest">TPBank Visa Debit</span>
                                <p className="text-xs font-black text-amber-400 tracking-wider">PLATINUM MEMBER</p>
                              </div>
                              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center font-black text-xs">
                                VISA
                              </div>
                            </div>

                            <div>
                              <span className="text-[10px] text-purple-200/70 block">Tài khoản chính</span>
                              <span className="text-xl font-extrabold font-mono text-white tracking-tight">{formatVND(balance)}</span>
                              <p className="text-[10px] text-purple-300 font-mono mt-0.5">TK: 888 992 120 (S-Wallet liên kết)</p>
                            </div>
                          </div>
                        ) : (
                          /* CARD B: S-Wallet E-Wallet Premium Card */
                          <div className="absolute inset-0 bg-gradient-to-tr from-[#1b0a2f] via-[#2d0f5c] to-[#9b59b6] p-5 flex flex-col justify-between text-white transition-all duration-300">
                            <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/15 rounded-full blur-2xl pointer-events-none" />
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="text-[10px] text-purple-200/80 uppercase font-black tracking-widest">TPBank S-Wallet</span>
                                <p className="text-xs font-black text-green-400 tracking-wider">SECURED BY PCI-DSS</p>
                              </div>
                              <div className="w-7 h-5 bg-[#ea5b0c] rounded-md flex items-center justify-center font-black text-[9px] text-white">
                                ePay
                              </div>
                            </div>

                            <div>
                              <span className="text-[10px] text-purple-200/70 block">Số dư Khả dụng Ví</span>
                              <span className="text-xl font-extrabold font-mono text-white tracking-tight">{formatVND(balance)}</span>
                              <p className="text-[10px] text-purple-300 font-mono mt-0.5">S-Wallet ID: SW-289381920</p>
                            </div>
                          </div>
                        )}

                        {/* Slide dots selector indicator */}
                        <div className="absolute bottom-3 right-4 flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => setCardIndex(0)}
                            className={`w-1.5 h-1.5 rounded-full transition-all ${cardIndex === 0 ? 'bg-[#ea5b0c] w-3.5' : 'bg-white/40'}`}
                          />
                          <button
                            type="button"
                            onClick={() => setCardIndex(1)}
                            className={`w-1.5 h-1.5 rounded-full transition-all ${cardIndex === 1 ? 'bg-[#ea5b0c] w-3.5' : 'bg-white/40'}`}
                          />
                        </div>
                      </div>

                      {/* FAST FINANCIAL ACTIONS BAR */}
                      <div className="grid grid-cols-3 gap-2 bg-[#160d26]/60 p-2 rounded-2xl border border-purple-950">
                        <button
                          type="button"
                          onClick={() => setActiveModal('deposit')}
                          className="flex flex-col items-center p-2 rounded-xl hover:bg-purple-950/40 transition-all active:scale-95"
                        >
                          <div className="w-8 h-8 rounded-lg bg-green-500/10 text-green-400 flex items-center justify-center mb-1">
                            <Plus className="w-4 h-4" />
                          </div>
                          <span className="text-[10px] font-bold text-purple-200">Nạp tiền</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setActiveModal('withdraw')}
                          className="flex flex-col items-center p-2 rounded-xl hover:bg-purple-950/40 transition-all active:scale-95"
                        >
                          <div className="w-8 h-8 rounded-lg bg-[#ea5b0c]/10 text-[#ea5b0c] flex items-center justify-center mb-1">
                            <DollarSign className="w-4 h-4" />
                          </div>
                          <span className="text-[10px] font-bold text-purple-200">Rút tiền</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setActiveModal('transfer')}
                          className="flex flex-col items-center p-2 rounded-xl hover:bg-purple-950/40 transition-all active:scale-95"
                        >
                          <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center mb-1">
                            <ArrowRight className="w-4 h-4" />
                          </div>
                          <span className="text-[10px] font-bold text-purple-200">Chuyển ví</span>
                        </button>
                      </div>

                      {/* APP FUNCTIONS GRID (8 phím tắt chính giống app TPBank) */}
                      <div className="space-y-2">
                        <span className="text-[10px] text-purple-300 font-black uppercase tracking-widest block">Dịch vụ TPBank S-Wallet</span>
                        <div className="grid grid-cols-4 gap-y-3 gap-x-2 text-center bg-[#160d26]/30 border border-purple-950/50 p-4 rounded-2xl">
                          {/* 1. Chuyển tiền */}
                          <button
                            type="button"
                            onClick={() => setActiveModal('transfer')}
                            className="flex flex-col items-center gap-1 group cursor-pointer active:scale-95"
                          >
                            <div className="w-10 h-10 rounded-xl bg-[#501978]/20 border border-purple-900 text-purple-300 flex items-center justify-center group-hover:bg-[#ea5b0c] group-hover:text-white transition-all">
                              💸
                            </div>
                            <span className="text-[10px] font-bold text-purple-200 block truncate w-full">Chuyển tiền</span>
                          </button>

                          {/* 2. Quét QR */}
                          <button
                            type="button"
                            onClick={() => setActiveTab('scan')}
                            className="flex flex-col items-center gap-1 group cursor-pointer active:scale-95"
                          >
                            <div className="w-10 h-10 rounded-xl bg-[#501978]/20 border border-purple-900 text-purple-300 flex items-center justify-center group-hover:bg-[#ea5b0c] group-hover:text-white transition-all">
                              <QrCode className="w-4 h-4" />
                            </div>
                            <span className="text-[10px] font-bold text-purple-200 block truncate w-full">Quét VietQR</span>
                          </button>

                          {/* 3. Tiết kiệm Online */}
                          <button
                            type="button"
                            onClick={() => setActiveTab('savings')}
                            className="flex flex-col items-center gap-1 group cursor-pointer active:scale-95"
                          >
                            <div className="w-10 h-10 rounded-xl bg-[#501978]/20 border border-purple-900 text-purple-300 flex items-center justify-center group-hover:bg-[#ea5b0c] group-hover:text-white transition-all">
                              <PiggyBank className="w-4 h-4" />
                            </div>
                            <span className="text-[10px] font-bold text-purple-200 block truncate w-full">S-Savings</span>
                          </button>

                          {/* 4. Đặt vé máy bay */}
                          <button
                            type="button"
                            onClick={() => setActiveView('flight')}
                            className="flex flex-col items-center gap-1 group cursor-pointer active:scale-95 animate-pulse"
                          >
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#ea5b0c] to-[#ffa45a] text-white flex items-center justify-center shadow-lg shadow-[#ea5b0c]/10">
                              <Plane className="w-4.5 h-4.5" />
                            </div>
                            <span className="text-[10px] font-bold text-white block truncate w-full">Vé máy bay</span>
                          </button>

                          {/* 5. Đặt khách sạn */}
                          <button
                            type="button"
                            onClick={() => setActiveView('hotel')}
                            className="flex flex-col items-center gap-1 group cursor-pointer active:scale-95"
                          >
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/10">
                              <Hotel className="w-4.5 h-4.5" />
                            </div>
                            <span className="text-[10px] font-bold text-white block truncate w-full">Khách sạn</span>
                          </button>

                          {/* 6. Thanh toán hoá đơn */}
                          <button
                            type="button"
                            onClick={() => setIsBillOpen(true)}
                            className="flex flex-col items-center gap-1 group cursor-pointer active:scale-95"
                          >
                            <div className="w-10 h-10 rounded-xl bg-[#501978]/20 border border-purple-900 text-purple-300 flex items-center justify-center group-hover:bg-[#ea5b0c] group-hover:text-white transition-all">
                              <Zap className="w-4 h-4" />
                            </div>
                            <span className="text-[10px] font-bold text-purple-200 block truncate w-full">Hoá đơn</span>
                          </button>

                          {/* 7. Lịch sử */}
                          <button
                            type="button"
                            onClick={() => setActiveTab('history')}
                            className="flex flex-col items-center gap-1 group cursor-pointer active:scale-95"
                          >
                            <div className="w-10 h-10 rounded-xl bg-[#501978]/20 border border-purple-900 text-purple-300 flex items-center justify-center group-hover:bg-[#ea5b0c] group-hover:text-white transition-all">
                              <Clock className="w-4 h-4" />
                            </div>
                            <span className="text-[10px] font-bold text-purple-200 block truncate w-full">Lịch sử GD</span>
                          </button>

                          {/* 8. Đăng xuất */}
                          <button
                            type="button"
                            onClick={() => {
                              setIsLoggedIn(false);
                              triggerPushBanner('Bảo mật', 'Bạn đã đăng xuất khỏi ứng dụng an toàn.');
                            }}
                            className="flex flex-col items-center gap-1 group cursor-pointer active:scale-95"
                          >
                            <div className="w-10 h-10 rounded-xl bg-rose-950/20 border border-rose-900/40 text-rose-400 flex items-center justify-center group-hover:bg-rose-600 group-hover:text-white transition-all">
                              <LogOut className="w-4 h-4" />
                            </div>
                            <span className="text-[10px] font-bold text-rose-400 block truncate w-full">Thoát</span>
                          </button>
                        </div>
                      </div>

                      {/* SWIPEABLE PROMO SCROLL */}
                      <div className="space-y-2">
                        <span className="text-[10px] text-purple-300 font-black uppercase tracking-widest block">Ưu đãi nổi bật</span>
                        <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-none snap-x">
                          {/* Banner 1 */}
                          <div 
                            onClick={() => setActiveView('flight')}
                            className="w-full min-w-[260px] max-w-[280px] bg-gradient-to-br from-[#240e43] to-[#3b1262] border border-purple-500/10 p-3.5 rounded-2xl text-left space-y-1 relative overflow-hidden cursor-pointer snap-start hover:border-purple-500/30 transition-all"
                          >
                            <span className="text-[8px] bg-[#ea5b0c]/15 text-[#ea5b0c] px-2 py-0.5 rounded-full font-black uppercase tracking-wider w-max block">BAY QUỐC TẾ</span>
                            <h4 className="text-xs font-bold text-white line-clamp-1">Vé máy bay quốc tế đồng giá 399k</h4>
                            <p className="text-[9px] text-purple-300 line-clamp-2">Săn vé Vietnam Airlines cực dễ trực tiếp trên ứng dụng TPBank Mobile.</p>
                          </div>

                          {/* Banner 2 */}
                          <div 
                            onClick={() => setActiveView('hotel')}
                            className="w-full min-w-[260px] max-w-[280px] bg-gradient-to-br from-[#101b3a] to-[#122c6b] border border-blue-500/10 p-3.5 rounded-2xl text-left space-y-1 relative overflow-hidden cursor-pointer snap-start hover:border-blue-500/30 transition-all"
                          >
                            <span className="text-[8px] bg-blue-500/15 text-blue-400 px-2 py-0.5 rounded-full font-black uppercase tracking-wider w-max block">DU LỊCH 5 SAO</span>
                            <h4 className="text-xs font-bold text-white line-clamp-1">Hoàn tiền 10% khi đặt khách sạn VIP</h4>
                            <p className="text-[9px] text-purple-300 line-clamp-2">Kỳ nghỉ mơ ước hoàn tiền tức thì về ví TPBank ePay S-Wallet cực hời.</p>
                          </div>
                        </div>
                      </div>

                      {/* MICRO TRANSACTIONS PREVIEW (List of 3 latest items) */}
                      <div className="bg-[#160d26]/40 border border-purple-950/40 p-4 rounded-2xl space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] text-purple-300 font-black uppercase tracking-widest block">Giao dịch gần đây</span>
                          <button
                            type="button"
                            onClick={() => setActiveTab('history')}
                            className="text-[10px] text-[#ea5b0c] hover:underline font-bold"
                          >
                            Tất cả
                          </button>
                        </div>

                        <div className="space-y-2">
                          {transactions.slice(0, 3).map(tx => {
                            const isInc = tx.type === 'deposit' || tx.type === 'receive';
                            return (
                              <div
                                key={tx.id}
                                onClick={() => setSelectedReceiptTx(tx)}
                                className="flex justify-between items-center p-2 hover:bg-purple-950/30 rounded-xl cursor-pointer transition-all border border-transparent hover:border-purple-900/30"
                              >
                                <div className="flex items-center gap-2">
                                  <span className="text-base">{isInc ? '📥' : '📤'}</span>
                                  <div className="text-left min-w-0">
                                    <span className="text-xs font-bold text-white block truncate max-w-[130px] sm:max-w-[180px]">{tx.description}</span>
                                    <span className="text-[9px] text-purple-400 font-mono block -mt-0.5">{tx.timestamp}</span>
                                  </div>
                                </div>
                                <span className={`text-xs font-bold font-mono ${isInc ? 'text-emerald-400' : 'text-rose-400'}`}>
                                  {isInc ? '+' : '-'}{formatVND(tx.amount)}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                    </div>
                  )}

                  {/* TAB 2: TRANSACTION HISTORY */}
                  {activeTab === 'history' && (
                    <div className="p-4 space-y-4 animate-in fade-in duration-150">
                      <TransactionHistory 
                        transactions={transactions} 
                        onAddCustomTransaction={handleManualSandboxReceive} 
                      />
                    </div>
                  )}

                  {/* TAB 3: QR CODE PAY SCANNER */}
                  {activeTab === 'scan' && (
                    <div className="h-full">
                      <QrScanModule
                        walletBalance={balance}
                        onPayment={handleBookingPayment}
                        onReceiveMoney={(amount, sender) => {
                          // Simulates receiving money
                          setTimeout(() => {
                            handleSimulatedIncomingPayment(amount, sender);
                          }, 1500);
                        }}
                        customerName="NGUYỄN VĂN A"
                      />
                    </div>
                  )}

                  {/* TAB 4: SAVINGS TABS */}
                  {activeTab === 'savings' && (
                    <div className="h-full">
                      <SavingsBookModule
                        walletBalance={balance}
                        savingsBooks={savingsBooks}
                        onOpenSavings={handleOpenSavings}
                        onWithdrawSavings={handleWithdrawSavings}
                        onSimulateInterest={handleSimulateSavingsInterest}
                      />
                    </div>
                  )}

                  {/* TAB 5: SETTINGS */}
                  {activeTab === 'settings' && (
                    <div className="p-4 space-y-4 animate-in fade-in duration-150 text-left">
                      <h2 className="text-sm font-bold uppercase tracking-widest text-purple-300">Cài đặt ứng dụng</h2>
                      
                      {/* Profiles info */}
                      <div className="bg-[#160d26]/60 border border-purple-950 p-4 rounded-2xl flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#ea5b0c] to-[#ff914d] flex items-center justify-center font-black text-white text-lg">
                          A
                        </div>
                        <div>
                          <h3 className="text-xs sm:text-sm font-black text-white">Nguyễn Văn A</h3>
                          <p className="text-[10px] text-purple-400 font-mono mt-0.5">Mã KH: TPB-VIP998124213</p>
                          <span className="inline-block text-[8px] font-black tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-full mt-1 uppercase">
                            {vipLevel} Member
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        {/* Settings card 1 */}
                        <div className="bg-[#160d26]/40 border border-purple-950/40 rounded-2xl divide-y divide-purple-950/50 overflow-hidden text-xs text-purple-200">
                          <div className="flex justify-between items-center p-3">
                            <span>Liên kết Ví S-Wallet</span>
                            <input
                              type="checkbox"
                              checked={walletLinked}
                              onChange={(e) => {
                                setWalletLinked(e.target.checked);
                                triggerPushBanner('Liên kết ví', e.target.checked ? 'Đã liên kết ví ePay thành công.' : 'Đã huỷ liên kết ví.');
                              }}
                              className="w-4 h-4 text-[#ea5b0c] bg-purple-950 border-purple-900 rounded"
                            />
                          </div>

                          <div className="flex justify-between items-center p-3">
                            <span>Hạng thành viên Vip</span>
                            <button
                              type="button"
                              onClick={() => {
                                setVipLevel(prev => prev === 'Gold VIP' ? 'Standard' : 'Gold VIP');
                                triggerPushBanner('Thành viên VIP', `Đã cập nhật hạng thành ${vipLevel === 'Gold VIP' ? 'Thường' : 'Gold VIP'}.`);
                              }}
                              className="font-bold text-[#ea5b0c]"
                            >
                              {vipLevel} ➜ Đổi
                            </button>
                          </div>

                          <div className="flex justify-between items-center p-3">
                            <span>Thanh toán một chạm OTP</span>
                            <span className="font-bold text-green-400">Đã Kích Hoạt</span>
                          </div>
                        </div>

                        {/* Settings card 2 */}
                        <div className="bg-[#160d26]/40 border border-purple-950/40 rounded-2xl divide-y divide-purple-950/50 overflow-hidden text-xs text-purple-200">
                          <button
                            type="button"
                            onClick={() => {
                              setIsLoggedIn(false);
                              triggerPushBanner('Đăng xuất', 'Bạn đã khoá ứng dụng an toàn.');
                            }}
                            className="w-full text-left p-3 hover:bg-purple-950/20 text-rose-400 font-bold flex items-center justify-between"
                          >
                            <span>Khóa bảo mật (Yêu cầu FaceID)</span>
                            <Lock className="w-4 h-4" />
                          </button>
                          
                          <button
                            type="button"
                            onClick={handleResetSandbox}
                            className="w-full text-left p-3 hover:bg-red-950/20 text-red-400 font-bold flex items-center justify-between"
                          >
                            <span>Đặt lại dữ liệu mô phỏng</span>
                            <AlertCircle className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Security badge */}
                      <div className="p-3 bg-purple-950/10 rounded-xl text-[10px] text-purple-500 text-center leading-relaxed">
                        Ứng dụng tuân thủ chuẩn an ninh bảo mật sinh trắc học quốc tế và mã hóa toàn vẹn ISO-27001.
                      </div>
                    </div>
                  )}

                </div>

                {/* 2.1.3 IN-SCREEN FULL OVERLAYS (FLIGHT BOOKING OR HOTEL BOOKING MINI-APPS) */}
                {/* 1. FLIGHT BOOKING PANEL SLIDEOVER */}
                {activeView === 'flight' && (
                  <div className="absolute inset-0 z-40 bg-[#0d0517] flex flex-col animate-in slide-in-from-bottom duration-250">
                    <FlightBooking
                      walletBalance={balance}
                      onPayment={handleBookingPayment}
                      onClose={() => {
                        setActiveView('dashboard');
                        setActiveTab('home');
                      }}
                    />
                  </div>
                )}

                {/* 2. HOTEL BOOKING PANEL SLIDEOVER */}
                {activeView === 'hotel' && (
                  <div className="absolute inset-0 z-40 bg-[#0d0517] flex flex-col animate-in slide-in-from-bottom duration-250">
                    <HotelBooking
                      walletBalance={balance}
                      onPayment={handleBookingPayment}
                      onClose={() => {
                        setActiveView('dashboard');
                        setActiveTab('home');
                      }}
                    />
                  </div>
                )}

                {/* 2.1.4 PREMIUM BOTTOM NAVIGATION BAR (TRANG CHỦ, LỊCH SỬ, QUÉT QR, TIẾT KIỆM, CÀI ĐẶT) */}
                <nav className="absolute bottom-0 left-0 right-0 h-16 bg-[#160a2c]/95 border-t border-purple-950/50 flex items-center justify-between px-3 backdrop-blur-md z-30 select-none">
                  
                  {/* Item 1: Home */}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('home');
                      setActiveView('dashboard');
                    }}
                    className={`flex-1 flex flex-col items-center justify-center h-full transition-all cursor-pointer ${
                      activeTab === 'home' ? 'text-[#ea5b0c] scale-105' : 'text-purple-400 hover:text-purple-200'
                    }`}
                  >
                    <Compass className="w-5 h-5" />
                    <span className="text-[9px] font-bold mt-1">Trang chủ</span>
                  </button>

                  {/* Item 2: Lịch sử */}
                  <button
                    type="button"
                    onClick={() => setActiveTab('history')}
                    className={`flex-1 flex flex-col items-center justify-center h-full transition-all cursor-pointer ${
                      activeTab === 'history' ? 'text-[#ea5b0c] scale-105' : 'text-purple-400 hover:text-purple-200'
                    }`}
                  >
                    <Clock className="w-5 h-5" />
                    <span className="text-[9px] font-bold mt-1">Lịch sử</span>
                  </button>

                  {/* Item 3: QUÉT QR (Featured circular button in middle) */}
                  <button
                    type="button"
                    onClick={() => setActiveTab('scan')}
                    className={`flex-1 flex flex-col items-center justify-center h-full relative -mt-4 transition-all cursor-pointer`}
                  >
                    <div className={`w-11 h-11 rounded-full flex items-center justify-center shadow-lg transition-all ${
                      activeTab === 'scan' 
                        ? 'bg-[#ea5b0c] text-white scale-110 shadow-[#ea5b0c]/30' 
                        : 'bg-gradient-to-tr from-[#501978] to-[#8e44ad] text-white hover:scale-105 shadow-purple-500/20'
                    }`}>
                      <QrCode className="w-5 h-5" />
                    </div>
                    <span className={`text-[9px] font-bold mt-1 ${activeTab === 'scan' ? 'text-[#ea5b0c]' : 'text-purple-400'}`}>Quét QR</span>
                  </button>

                  {/* Item 4: Tiết kiệm */}
                  <button
                    type="button"
                    onClick={() => setActiveTab('savings')}
                    className={`flex-1 flex flex-col items-center justify-center h-full transition-all cursor-pointer ${
                      activeTab === 'savings' ? 'text-[#ea5b0c] scale-105' : 'text-purple-400 hover:text-purple-200'
                    }`}
                  >
                    <PiggyBank className="w-5 h-5" />
                    <span className="text-[9px] font-bold mt-1">Tiết kiệm</span>
                  </button>

                  {/* Item 5: Cài đặt */}
                  <button
                    type="button"
                    onClick={() => setActiveTab('settings')}
                    className={`flex-1 flex flex-col items-center justify-center h-full transition-all cursor-pointer ${
                      activeTab === 'settings' ? 'text-[#ea5b0c] scale-105' : 'text-purple-400 hover:text-purple-200'
                    }`}
                  >
                    <Settings className="w-5 h-5" />
                    <span className="text-[9px] font-bold mt-1">Cài đặt</span>
                  </button>
                </nav>

                {/* 2.1.5 FLOATING iOS/ANDROID STYLE OTT NOTIFICATION BANNER */}
                {activePush && (
                  <div 
                    onClick={() => {
                      // Tapping push banner opens latest transaction or alerts
                      setActivePush(null);
                      setActiveTab('history');
                    }}
                    className="absolute top-12 left-3 right-3 bg-[#1c0e2f]/95 border border-purple-500/20 text-white p-3 rounded-2xl shadow-2xl flex items-start gap-2.5 backdrop-blur-md animate-in slide-in-from-top duration-300 z-50 cursor-pointer hover:bg-purple-950 transition-all select-none"
                  >
                    {/* Tiny TPBank logo representation */}
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#501978] to-[#ea5b0c] flex items-center justify-center text-[10px] font-black text-white mt-0.5">
                      TP
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <div className="flex justify-between items-baseline">
                        <span className="text-[10px] font-black text-purple-200 uppercase tracking-wide">TPBank 🔔 vừa xong</span>
                        <span className="text-[8px] text-purple-400 font-mono font-bold">{activePush.timestamp}</span>
                      </div>
                      <h5 className="text-[11px] font-extrabold text-[#ea5b0c] leading-tight mt-0.5">{activePush.title}</h5>
                      <p className="text-[10px] text-purple-100 leading-snug mt-0.5 line-clamp-2 font-medium">{activePush.message}</p>
                    </div>
                  </div>
                )}
              </>
            )}

          </div>
        </div>

        {/* 3. DESKTOP MARKETING & USER MANUAL (Only shown on side when deviceMode is 'phone' on large screens) */}
        {deviceMode === 'phone' && (
          <div className="hidden xl:flex flex-col max-w-xs space-y-4 text-left ml-8 text-xs text-purple-400/80">
            <div className="bg-[#160d26]/40 border border-purple-950/40 p-5 rounded-2xl space-y-3 shadow-lg">
              <h4 className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-1.5">
                <HeartHandshake className="w-4 h-4 text-[#ea5b0c]" /> Hướng dẫn Trải Nghiệm
              </h4>
              <p className="leading-relaxed">
                Chào mừng bạn đến với mô phỏng ứng dụng **TPBank Mobile** nâng cao:
              </p>
              <ul className="space-y-1.5 list-disc list-inside">
                <li>Sử dụng phím **Face ID** để đăng nhập cực ngầu.</li>
                <li>Thử nghiệm mua vé máy bay hoặc khách sạn ngay trên grid để chứng kiến luồng thanh toán ví **S-Wallet** mượt mà.</li>
                <li>Tạo mã VietQR nhận tiền tự động tại tab **Quét QR**.</li>
                <li>Gửi tiết kiệm thông minh tích lũy lãi tại tab **Tiết kiệm**.</li>
              </ul>
            </div>
          </div>
        )}
      </main>

      {/* Floating Push Toast Alerts inside browser workspace */}
      <ToastList toasts={toasts} onCloseToast={(id) => setToasts(prev => prev.filter(t => t.id !== id))} />

      {/* Notification Center sidebar panel drawer overlay */}
      <NotificationCenter
        notifications={notifications}
        onRead={(id) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))}
        onReadAll={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
        onDelete={(id) => setNotifications(prev => prev.filter(n => n.id !== id))}
        onClearAll={() => setNotifications([])}
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
      />

      {/* S-Wallet Action Modals (Deposit/Withdrawal/Transfer) */}
      <DepositModal
        mode={activeModal}
        onClose={() => setActiveModal(null)}
        onAction={handleModalAction}
      />

      {/* Interactive Bill Payment Modal */}
      <BillPaymentModal
        isOpen={isBillOpen}
        onClose={() => setIsBillOpen(false)}
        walletBalance={balance}
        onPayment={handleBookingPayment}
      />

      {/* Transaction Details Modal Receipt overlay inside layout */}
      {selectedReceiptTx && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#1b0a2f] border border-purple-500/20 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="bg-[#2a1347] p-4 text-center relative">
              <button
                type="button"
                onClick={() => setSelectedReceiptTx(null)}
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
                  selectedReceiptTx.type === 'deposit' || selectedReceiptTx.type === 'receive' 
                    ? 'text-emerald-400' 
                    : 'text-rose-400'
                }`}>
                  {selectedReceiptTx.type === 'deposit' || selectedReceiptTx.type === 'receive' ? '+' : '-'}
                  {formatVND(selectedReceiptTx.amount)}
                </div>
              </div>

              {/* Decorative dotted separator */}
              <div className="border-b-2 border-dashed border-purple-950/40 my-3" />

              <div className="space-y-2.5 text-xs text-purple-200 text-left">
                <div className="flex justify-between">
                  <span className="text-purple-400">Loại dịch vụ:</span>
                  <span className="font-bold text-white">
                    {selectedReceiptTx.type === 'deposit' ? 'Nạp tiền vào ví' :
                     selectedReceiptTx.type === 'withdraw' ? 'Rút tiền ngân hàng' :
                     selectedReceiptTx.type === 'transfer' ? 'Chuyển tiền' :
                     selectedReceiptTx.type === 'flight' ? 'Vé máy bay' :
                     selectedReceiptTx.type === 'hotel' ? 'Khách sạn' : 'Nhận tiền'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-400">Thời gian:</span>
                  <span className="font-medium text-purple-200 font-mono">{selectedReceiptTx.timestamp}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-400">Mã giao dịch:</span>
                  <span className="font-bold text-[#ea5b0c] font-mono">{selectedReceiptTx.referenceCode}</span>
                </div>
                <div className="flex justify-between items-start gap-3">
                  <span className="text-purple-400 shrink-0">Nội dung:</span>
                  <span className="font-medium text-purple-100 text-right">{selectedReceiptTx.description}</span>
                </div>
                {selectedReceiptTx.sender && (
                  <div className="flex justify-between">
                    <span className="text-purple-400">Người gửi:</span>
                    <span className="font-semibold text-purple-200">{selectedReceiptTx.sender}</span>
                  </div>
                )}
                {selectedReceiptTx.receiver && (
                  <div className="flex justify-between">
                    <span className="text-purple-400">Người nhận:</span>
                    <span className="font-semibold text-purple-200">{selectedReceiptTx.receiver}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-purple-400">Trạng thái:</span>
                  <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded text-[10px]">Thành công</span>
                </div>
              </div>
            </div>

            {/* Modal Footer actions */}
            <div className="p-4 bg-[#130722] border-t border-purple-950/40 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => alert('Đã lưu biên nhận về máy!')}
                className="flex items-center justify-center gap-1.5 py-2 border border-purple-800/40 hover:bg-purple-950/40 text-purple-300 rounded-xl text-xs font-bold transition-all"
              >
                Lưu ảnh
              </button>
              <button
                type="button"
                onClick={() => alert('Đã sao chép liên kết chia sẻ biên nhận!')}
                className="flex items-center justify-center gap-1.5 py-2 bg-[#ea5b0c] hover:bg-[#ff7b2b] text-white rounded-xl text-xs font-bold transition-all"
              >
                Chia sẻ
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
