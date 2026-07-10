import React, { useState } from 'react';
import { Search, Hotel, Calendar, Users, MapPin, Star, ShieldCheck, CheckCircle2, ChevronRight, X, Sparkles, AlertCircle } from 'lucide-react';
import { HotelBookingData } from '../types';

interface HotelBookingProps {
  walletBalance: number;
  onPayment: (amount: number, description: string, type: 'hotel', metadata: Partial<HotelBookingData>) => boolean;
  onClose: () => void;
}

const LOCATIONS = [
  { code: 'HAN', city: 'Hà Nội', region: 'Miền Bắc' },
  { code: 'SGN', city: 'Hồ Chí Minh', region: 'Miền Nam' },
  { code: 'DAD', city: 'Đà Nẵng', region: 'Miền Trung' },
  { code: 'PQC', city: 'Phú Quốc', region: 'Kiên Giang' },
  { code: 'CXR', city: 'Nha Trang', region: 'Khánh Hòa' },
];

const mockHotels = [
  { id: 'HT-001', hotelName: 'Sofitel Legend Metropole Hanoi', rating: 5, location: 'HAN', pricePerNight: 4500000, desc: 'Khách sạn di sản sang trọng bậc nhất thủ đô', stars: 5, bgGradient: 'from-amber-900 to-stone-900' },
  { id: 'HT-002', hotelName: 'InterContinental Danang Sun Peninsula Resort', rating: 5, location: 'DAD', pricePerNight: 8500000, desc: 'Khu nghỉ dưỡng sang trọng đẳng cấp thế giới bên bán đảo Sơn Trà', stars: 5, bgGradient: 'from-blue-950 to-purple-950' },
  { id: 'HT-003', hotelName: 'The Reverie Saigon', rating: 5, location: 'SGN', pricePerNight: 6200000, desc: 'Thiết kế hoàng gia Ý độc nhất giữa trung tâm quận 1', stars: 5, bgGradient: 'from-purple-900 to-indigo-950' },
  { id: 'HT-004', hotelName: 'JW Marriott Phu Quoc Emerald Bay Resort', rating: 5, location: 'PQC', pricePerNight: 5500000, desc: 'Kiến trúc đại học giả tưởng độc đáo ngay bãi Khem xanh ngọc', stars: 5, bgGradient: 'from-emerald-950 to-teal-950' },
  { id: 'HT-005', hotelName: 'Vinpearl Luxury Nha Trang', rating: 4.8, location: 'CXR', pricePerNight: 3800000, desc: 'Biệt thự sang trọng biệt lập ven vịnh Nha Trang xanh mát', stars: 5, bgGradient: 'from-indigo-950 to-slate-900' },
];

export const HotelBooking: React.FC<HotelBookingProps> = ({
  walletBalance,
  onPayment,
  onClose,
}) => {
  const [targetLocation, setTargetLocation] = useState('DAD');
  const [checkIn, setCheckIn] = useState('2026-07-20');
  const [checkOut, setCheckOut] = useState('2026-07-22');
  const [roomType, setRoomType] = useState('Deluxe Double Room');
  const [guestName, setGuestName] = useState('NGUYEN VAN A');
  const [isSearched, setIsSearched] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState<any | null>(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [bookedHotel, setBookedHotel] = useState<HotelBookingData | null>(null);

  const calculateNights = () => {
    try {
      const d1 = new Date(checkIn);
      const d2 = new Date(checkOut);
      const diffTime = Math.abs(d2.getTime() - d1.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return isNaN(diffDays) ? 1 : diffDays;
    } catch {
      return 1;
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (new Date(checkIn) >= new Date(checkOut)) {
      alert('Ngày nhận phòng phải trước ngày trả phòng!');
      return;
    }
    setIsSearched(true);
    setSelectedHotel(null);
  };

  const handleSelectHotel = (hotel: any) => {
    setSelectedHotel(hotel);
    setShowCheckout(true);
  };

  const handleConfirmPayment = () => {
    if (!guestName.trim()) {
      alert('Vui lòng nhập tên khách nhận phòng!');
      return;
    }

    const nights = calculateNights();
    const pricePerNight = selectedHotel.pricePerNight;
    const totalPrice = pricePerNight * nights;
    const destName = LOCATIONS.find(l => l.code === targetLocation)?.city || targetLocation;

    const desc = `Dat phong KS ${selectedHotel.hotelName} (${nights} dem tại ${destName}) cho ${guestName}`;

    const hotelMeta: Partial<HotelBookingData> = {
      hotelName: selectedHotel.hotelName,
      location: destName,
      checkIn: checkIn,
      checkOut: checkOut,
      roomType: roomType,
      pricePerNight: pricePerNight,
      totalNights: nights,
      totalPrice: totalPrice,
      guestName: guestName.toUpperCase(),
      rating: selectedHotel.rating,
    };

    const success = onPayment(totalPrice, desc, 'hotel', hotelMeta);
    if (success) {
      setBookedHotel({
        id: `HTV-${Math.floor(Math.random() * 900000) + 100000}`,
        ...hotelMeta,
        bookingStatus: 'confirmed',
      } as HotelBookingData);
      setShowCheckout(false);
    }
  };

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num);
  };

  return (
    <div className="bg-[#0b0518] min-h-screen text-white flex flex-col relative animate-in fade-in duration-200">
      {/* Header */}
      <div className="p-4 sm:p-6 bg-gradient-to-r from-[#240a3e] to-[#45105e] border-b border-purple-950/40 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#ea5b0c] text-white rounded-xl flex items-center justify-center shadow-lg shadow-[#ea5b0c]/10">
            <Hotel className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold">Đặt Phòng Khách Sạn</h2>
            <p className="text-[11px] text-purple-300 font-medium">Bảo chứng giá tốt nhất tại 5000+ khu nghỉ dưỡng cao cấp</p>
          </div>
        </div>
        <button
          id="close-hotel-booking-btn"
          onClick={onClose}
          className="text-xs bg-purple-950 hover:bg-red-950 text-purple-300 hover:text-white px-3 py-1.5 rounded-xl border border-purple-900/50 transition-colors cursor-pointer"
        >
          Trở lại TPBank
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 max-w-4xl mx-auto w-full space-y-6">
        {/* Booking Voucher Confirmed Screen */}
        {bookedHotel ? (
          <div className="max-w-md mx-auto bg-[#1b0a2f] border border-green-500/30 rounded-2xl p-6 shadow-2xl relative animate-in zoom-in-95 duration-200 text-center space-y-5">
            <div className="w-14 h-14 bg-green-500/10 text-green-400 border border-green-500/20 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Xác Nhận Đặt Phòng!</h3>
              <p className="text-xs text-purple-300 mt-1">Voucher đặt phòng điện tử đã được kích hoạt trực tiếp trên ví của quý khách</p>
            </div>

            {/* Hotel Voucher Ticket UI */}
            <div className="bg-white text-[#200e3a] rounded-xl overflow-hidden shadow-xl text-left font-sans">
              <div className="p-4 bg-gradient-to-r from-[#4d1470] to-[#240e43] text-white flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Hotel className="w-4 h-4 text-[#ea5b0c]" />
                  <span className="text-xs font-bold uppercase tracking-wider">E-Voucher Khách Sạn</span>
                </div>
                <span className="text-[10px] bg-emerald-500 text-white px-2 py-0.5 rounded-full font-bold">PAID / CONFIRMED</span>
              </div>

              <div className="p-4 space-y-3.5">
                <div>
                  <span className="text-[10px] text-gray-400 block font-semibold">TÊN KHÁCH SẠN</span>
                  <span className="text-sm font-extrabold text-gray-800">{bookedHotel.hotelName}</span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[10px] text-gray-400 block font-semibold">LOẠI PHÒNG</span>
                    <span className="text-xs font-bold text-gray-800">{bookedHotel.roomType}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 block font-semibold">KHÁCH NHẬN PHÒNG</span>
                    <span className="text-xs font-bold text-gray-800">{bookedHotel.guestName}</span>
                  </div>
                </div>

                <div className="border-t border-dashed border-gray-200 pt-3 grid grid-cols-3 gap-2">
                  <div>
                    <span className="text-[10px] text-gray-400 block font-semibold">CHECK IN</span>
                    <span className="text-[11px] font-bold text-gray-800 font-mono">{bookedHotel.checkIn}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 block font-semibold">CHECK OUT</span>
                    <span className="text-[11px] font-bold text-gray-800 font-mono">{bookedHotel.checkOut}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-gray-400 block font-semibold">SỐ ĐÊM</span>
                    <span className="text-xs font-bold text-[#ea5b0c] font-mono">{bookedHotel.totalNights} Đêm</span>
                  </div>
                </div>

                {/* Simulated check-in QR */}
                <div className="border-t border-dashed border-gray-200 pt-4 flex flex-col items-center justify-center">
                  <div className="bg-white p-2.5 rounded-xl border border-gray-200 mb-1.5 shadow-inner">
                    <div className="w-24 h-24 bg-[repeating-conic-gradient(black_0%_25%,transparent_0%_50%)] bg-[size:12px_12px]" />
                  </div>
                  <span className="text-[9px] text-gray-400 font-mono tracking-widest">{bookedHotel.id}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                id="book-another-hotel-btn"
                onClick={() => {
                  setBookedHotel(null);
                  setIsSearched(false);
                }}
                className="flex-1 py-2.5 bg-purple-950 hover:bg-purple-900 border border-purple-800/40 text-purple-300 hover:text-white rounded-xl text-xs font-bold transition-all"
              >
                Đặt thêm phòng
              </button>
              <button
                id="done-booking-hotel-btn"
                onClick={onClose}
                className="flex-1 py-2.5 bg-[#ea5b0c] hover:bg-[#ff7b2b] text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-[#ea5b0c]/10"
              >
                Về TPBank S-Wallet
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Search Filter Card */}
            <div className="bg-[#160d26] border border-purple-950/40 rounded-2xl p-5 sm:p-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 text-purple-600/30 text-8xl font-black select-none pointer-events-none">
                🏨
              </div>
              <form onSubmit={handleSearch} className="space-y-4 relative">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Destination Location Select */}
                  <div>
                    <label className="block text-xs font-bold text-purple-300 mb-1.5 uppercase tracking-wider">Thành phố / Điểm đến</label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-[#ea5b0c] absolute left-3 top-3.5 z-10" />
                      <select
                        id="hotel-location-select"
                        value={targetLocation}
                        onChange={(e) => setTargetLocation(e.target.value)}
                        className="w-full pl-9 pr-8 py-2.5 bg-purple-950/40 border border-purple-900/50 rounded-xl text-xs text-purple-100 focus:outline-none focus:border-purple-500 appearance-none font-semibold"
                      >
                        {LOCATIONS.map(loc => (
                          <option key={loc.code} value={loc.code} className="bg-[#1b0a2f] text-white">{loc.city} ({loc.region})</option>
                        ))}
                      </select>
                      <ChevronRight className="w-4 h-4 text-purple-500 absolute right-3 top-3.5 rotate-90 pointer-events-none" />
                    </div>
                  </div>

                  {/* Guest name */}
                  <div>
                    <label className="block text-xs font-bold text-purple-300 mb-1.5 uppercase tracking-wider">Khách nhận phòng</label>
                    <div className="relative">
                      <Users className="w-4 h-4 text-[#ea5b0c] absolute left-3 top-3.5" />
                      <input
                        id="hotel-guest-input"
                        type="text"
                        placeholder="NGUYEN VAN A"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 bg-purple-950/40 border border-purple-900/50 rounded-xl text-xs text-purple-100 focus:outline-none focus:border-purple-500 uppercase font-semibold"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Check-In Date */}
                  <div>
                    <label className="block text-xs font-bold text-purple-300 mb-1.5 uppercase tracking-wider">Check In</label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-[#ea5b0c] absolute left-3 top-3" />
                      <input
                        id="hotel-checkin-input"
                        type="date"
                        value={checkIn}
                        onChange={(e) => setCheckIn(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-purple-950/40 border border-purple-900/50 rounded-xl text-xs text-purple-100 font-mono focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  </div>

                  {/* Check-Out Date */}
                  <div>
                    <label className="block text-xs font-bold text-purple-300 mb-1.5 uppercase tracking-wider">Check Out</label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-[#ea5b0c] absolute left-3 top-3" />
                      <input
                        id="hotel-checkout-input"
                        type="date"
                        value={checkOut}
                        onChange={(e) => setCheckOut(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-purple-950/40 border border-purple-900/50 rounded-xl text-xs text-purple-100 font-mono focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  </div>

                  {/* Room Category Select */}
                  <div>
                    <label className="block text-xs font-bold text-purple-300 mb-1.5 uppercase tracking-wider">Hạng phòng</label>
                    <div className="relative">
                      <select
                        id="hotel-room-select"
                        value={roomType}
                        onChange={(e) => setRoomType(e.target.value)}
                        className="w-full pl-3 pr-8 py-2 bg-purple-950/40 border border-purple-900/50 rounded-xl text-xs text-purple-100 focus:outline-none focus:border-purple-500 appearance-none font-semibold"
                      >
                        <option value="Standard Twin Room" className="bg-[#1b0a2f] text-white">Standard Twin Room</option>
                        <option value="Deluxe Double Room" className="bg-[#1b0a2f] text-white">Deluxe Double Room</option>
                        <option value="Executive Suite" className="bg-[#1b0a2f] text-white">Executive Suite (+80% Price)</option>
                        <option value="Presidential Villa" className="bg-[#1b0a2f] text-white">Presidential Villa (+250% Price)</option>
                      </select>
                      <ChevronRight className="w-4 h-4 text-purple-500 absolute right-3 top-3 rotate-90 pointer-events-none" />
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    id="search-hotels-btn"
                    type="submit"
                    className="w-full py-2.5 bg-[#ea5b0c] hover:bg-[#ff7b2b] text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#ea5b0c]/10 active:scale-95"
                  >
                    <Search className="w-4 h-4" /> Tra Cứu Phòng Khách Sạn Trống
                  </button>
                </div>
              </form>
            </div>

            {/* Hotel Cards List */}
            {isSearched && (
              <div className="space-y-4 animate-in slide-in-from-bottom-5 duration-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-purple-300 uppercase tracking-widest">Khách sạn có sẵn tại khu vực</h3>
                  <span className="text-[10px] bg-purple-950 border border-purple-800 px-2 py-0.5 rounded-full text-purple-300 font-bold">
                    Khách sạn VIP
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {mockHotels
                    .filter(h => h.location === targetLocation)
                    .map((hotel) => {
                      let priceFactor = 1.0;
                      if (roomType === 'Executive Suite') priceFactor = 1.8;
                      if (roomType === 'Presidential Villa') priceFactor = 3.5;
                      const finalPrice = Math.round(hotel.pricePerNight * priceFactor);

                      return (
                        <div
                          id={`hotel-card-${hotel.id}`}
                          key={hotel.id}
                          className="bg-[#160d26] border border-purple-950/50 hover:border-purple-800/40 rounded-2xl overflow-hidden flex flex-col sm:flex-row transition-all group"
                        >
                          {/* Styled Left Thumbnail Grid */}
                          <div className={`w-full sm:w-32 h-32 shrink-0 bg-gradient-to-br ${hotel.bgGradient} flex flex-col items-center justify-center relative p-3 text-center`}>
                            <Hotel className="w-8 h-8 text-[#ea5b0c] mb-1 opacity-70 group-hover:scale-110 transition-transform" />
                            <span className="text-[9px] font-bold text-purple-300 tracking-wider">VIP PARTNER</span>
                            <div className="absolute top-2 left-2 bg-black/40 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                              <Star className="w-2.5 h-2.5 text-yellow-400 fill-yellow-400" />
                              <span className="text-[8px] font-bold font-mono text-white">{hotel.rating}</span>
                            </div>
                          </div>

                          {/* Middle Body */}
                          <div className="p-4 flex-1 flex flex-col justify-between">
                            <div>
                              <h4 className="text-sm font-bold text-white group-hover:text-[#ea5b0c] transition-colors line-clamp-1">{hotel.hotelName}</h4>
                              <p className="text-[10px] text-purple-400 mt-1 line-clamp-2 leading-relaxed">{hotel.desc}</p>
                            </div>
                            <div className="flex gap-2 mt-3 flex-wrap">
                              <span className="text-[9px] bg-purple-950 text-purple-300 px-1.5 py-0.5 rounded font-semibold">Free WiFi</span>
                              <span className="text-[9px] bg-purple-950 text-purple-300 px-1.5 py-0.5 rounded font-semibold">Bể Bơi</span>
                              <span className="text-[9px] bg-purple-950 text-purple-300 px-1.5 py-0.5 rounded font-semibold">Luxury Spa</span>
                            </div>
                          </div>

                          {/* Right Checkout Call-To-Action */}
                          <div className="p-4 bg-purple-950/10 sm:border-l border-purple-950/40 flex sm:flex-col justify-between items-center sm:justify-center gap-2 shrink-0 w-full sm:w-36">
                            <div className="text-left sm:text-center">
                              <span className="text-[9px] text-purple-400 block">Đơn giá / Đêm</span>
                              <span className="text-sm font-extrabold text-[#ea5b0c] font-mono">{formatVND(finalPrice)}</span>
                            </div>
                            <button
                              id={`book-hotel-${hotel.id}`}
                              onClick={() => handleSelectHotel({ ...hotel, pricePerNight: finalPrice })}
                              className="px-4 py-1.5 bg-purple-950 hover:bg-[#ea5b0c] text-[#ea5b0c] hover:text-white border border-[#ea5b0c]/30 hover:border-[#ea5b0c] rounded-xl text-xs font-bold transition-all flex items-center gap-1 active:scale-95"
                            >
                              Đặt phòng <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}

                  {mockHotels.filter(h => h.location === targetLocation).length === 0 && (
                    <div className="text-center py-6 text-purple-500 text-xs bg-[#160d26] rounded-2xl border border-purple-950/50">
                      Hiện tại chưa có khách sạn liên kết tại khu vực này. Vui lòng chọn Đà Nẵng, Hà Nội hoặc Sài Gòn để thử nghiệm!
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Checkout Modal Confirmation */}
      {showCheckout && selectedHotel && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#1b0a2f] border border-purple-500/20 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-4 bg-[#23153c] border-b border-purple-950/40 flex justify-between items-center">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#ea5b0c]" /> Hóa Đơn Đặt Phòng
              </h3>
              <button
                id="close-hotel-checkout-modal"
                onClick={() => setShowCheckout(false)}
                className="p-1 hover:bg-purple-950 text-purple-400 hover:text-white rounded-full transition-colors"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div className="bg-purple-950/20 border border-purple-900/30 p-3.5 rounded-xl space-y-2">
                <span className="text-[10px] text-purple-400 uppercase tracking-widest font-bold">Khách sạn chỉ định</span>
                <div className="text-xs font-extrabold text-white line-clamp-1">{selectedHotel.hotelName}</div>
                <div className="flex justify-between text-xs text-purple-200">
                  <span>Hạng phòng:</span>
                  <span className="font-bold text-amber-400">{roomType}</span>
                </div>
                <div className="flex justify-between text-xs text-purple-200">
                  <span>Thời gian ở:</span>
                  <span className="font-semibold">{checkIn} ➜ {checkOut} ({calculateNights()} Đêm)</span>
                </div>
                <div className="flex justify-between text-xs text-purple-200">
                  <span>Khách đại diện:</span>
                  <span className="font-bold text-white uppercase">{guestName}</span>
                </div>
              </div>

              {/* Receipt details */}
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-purple-400">Đơn giá ({calculateNights()} đêm)</span>
                  <span className="font-semibold font-mono text-purple-200">
                    {formatVND(selectedHotel.pricePerNight)} x {calculateNights()} Đêm
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-400">Thuế GTGT & Phí dịch vụ (5%)</span>
                  <span className="font-semibold font-mono text-purple-200">
                    {formatVND(selectedHotel.pricePerNight * calculateNights() * 0.05)}
                  </span>
                </div>
                <div className="border-t border-purple-950/40 pt-2 flex justify-between items-baseline">
                  <span className="text-purple-400 font-bold">Tổng thanh toán</span>
                  <span id="hotel-checkout-total" className="text-lg font-black font-mono text-[#ea5b0c]">
                    {formatVND(selectedHotel.pricePerNight * calculateNights() * 1.05)}
                  </span>
                </div>
              </div>

              {/* Wallet Integration Info */}
              <div className="bg-[#130722] border border-purple-500/10 p-3 rounded-xl space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-purple-300 font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#ea5b0c]" /> Số dư Ví ePay:
                  </span>
                  <span className="font-bold font-mono text-white">{formatVND(walletBalance)}</span>
                </div>
                {walletBalance < (selectedHotel.pricePerNight * calculateNights() * 1.05) && (
                  <div className="text-[10px] text-red-400 flex items-center gap-1.5 pt-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" /> Số dư ví không đủ! Vui lòng nạp thêm tiền.
                  </div>
                )}
              </div>
            </div>

            {/* Checkout Actions */}
            <div className="p-4 bg-[#130722] border-t border-purple-950/40">
              <button
                id="confirm-pay-hotel-btn"
                onClick={handleConfirmPayment}
                disabled={walletBalance < (selectedHotel.pricePerNight * calculateNights() * 1.05)}
                className="w-full py-2.5 bg-[#ea5b0c] hover:bg-[#ff7b2b] disabled:bg-purple-950/60 disabled:text-purple-500 disabled:border-purple-950 disabled:shadow-none text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-[#ea5b0c]/10 flex items-center justify-center gap-1.5"
              >
                <Hotel className="w-4 h-4" /> Xác nhận & Đặt phòng ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
