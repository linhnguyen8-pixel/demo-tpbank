import React, { useState } from 'react';
import { Search, Plane, Calendar, User, ArrowRight, ShieldCheck, Ticket, AlertCircle, Sparkles, CheckCircle2, ChevronRight, X } from 'lucide-react';
import { FlightBookingData } from '../types';

interface FlightBookingProps {
  walletBalance: number;
  onPayment: (amount: number, description: string, type: 'flight', metadata: Partial<FlightBookingData>) => boolean;
  onClose: () => void;
}

const AIRPORTS = [
  { code: 'HAN', city: 'Hà Nội (HAN)', name: 'Sân bay Nội Bài' },
  { code: 'SGN', city: 'Hồ Chí Minh (SGN)', name: 'Sân bay Tân Sơn Nhất' },
  { code: 'DAD', city: 'Đà Nẵng (DAD)', name: 'Sân bay Đà Nẵng' },
  { code: 'CXR', city: 'Nha Trang (CXR)', name: 'Sân bay Cam Ranh' },
  { code: 'PQC', city: 'Phú Quốc (PQC)', name: 'Sân bay Phú Quốc' },
];

const mockFlights = [
  { id: 'FL-001', airline: 'Vietnam Airlines', flightNumber: 'VN-213', departureTime: '06:00', arrivalTime: '08:15', duration: '2h 15m', logo: '🔴' },
  { id: 'FL-002', airline: 'Vietjet Air', flightNumber: 'VJ-182', departureTime: '09:30', arrivalTime: '11:45', duration: '2h 15m', logo: '🟡' },
  { id: 'FL-003', airline: 'Bamboo Airways', flightNumber: 'QH-224', departureTime: '13:15', arrivalTime: '15:30', duration: '2h 15m', logo: '🟢' },
  { id: 'FL-004', airline: 'Vietravel Airlines', flightNumber: 'VU-381', departureTime: '17:45', arrivalTime: '20:00', duration: '2h 15m', logo: '🔵' },
  { id: 'FL-005', airline: 'Vietnam Airlines', flightNumber: 'VN-257', departureTime: '21:00', arrivalTime: '23:15', duration: '2h 15m', logo: '🔴' },
];

export const FlightBooking: React.FC<FlightBookingProps> = ({
  walletBalance,
  onPayment,
  onClose,
}) => {
  const [fromAirport, setFromAirport] = useState('HAN');
  const [toAirport, setToAirport] = useState('SGN');
  const [departureDate, setDepartureDate] = useState('2026-07-15');
  const [ticketClass, setTicketClass] = useState<'Economy' | 'Business'>('Economy');
  const [passengerName, setPassengerName] = useState('NGUYEN VAN A');
  const [isSearched, setIsSearched] = useState(false);
  const [selectedFlight, setSelectedFlight] = useState<any | null>(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [bookedTicket, setBookedTicket] = useState<FlightBookingData | null>(null);

  const calculatePrice = (airline: string) => {
    let basePrice = 1200000; // 1.2M VND base
    if (airline === 'Vietnam Airlines') basePrice = 1850000;
    if (airline === 'Bamboo Airways') basePrice = 1450000;
    if (ticketClass === 'Business') basePrice *= 2.2;
    return basePrice;
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (fromAirport === toAirport) {
      alert('Điểm đi và điểm đến không được trùng nhau!');
      return;
    }
    setIsSearched(true);
    setSelectedFlight(null);
  };

  const handleSelectFlight = (flight: any) => {
    setSelectedFlight(flight);
    setShowCheckout(true);
  };

  const handleConfirmPayment = () => {
    if (!passengerName.trim()) {
      alert('Vui lòng nhập tên hành khách!');
      return;
    }

    const price = calculatePrice(selectedFlight.airline);
    const flightCode = selectedFlight.flightNumber;
    const fromCity = AIRPORTS.find(a => a.code === fromAirport)?.city.split(' ')[0] || fromAirport;
    const toCity = AIRPORTS.find(a => a.code === toAirport)?.city.split(' ')[0] || toAirport;

    const desc = `Thanh toan ve may bay ${flightCode} (${fromCity} -> ${toCity}) cho ${passengerName}`;
    
    const flightMeta: Partial<FlightBookingData> = {
      airline: selectedFlight.airline,
      flightNumber: flightCode,
      from: fromAirport,
      to: toAirport,
      departureDate: departureDate,
      departureTime: selectedFlight.departureTime,
      arrivalTime: selectedFlight.arrivalTime,
      price: price,
      class: ticketClass,
      passengerName: passengerName.toUpperCase(),
      seatNumber: `${Math.floor(Math.random() * 20) + 1}${['A', 'B', 'C', 'D', 'E', 'F'][Math.floor(Math.random() * 6)]}`,
    };

    const success = onPayment(price, desc, 'flight', flightMeta);
    if (success) {
      setBookedTicket({
        id: `TKB-${Math.floor(Math.random() * 900000) + 100000}`,
        ...flightMeta,
        bookingStatus: 'confirmed',
      } as FlightBookingData);
      setShowCheckout(false);
    }
  };

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num);
  };

  return (
    <div className="bg-[#0f071e] min-h-screen text-white flex flex-col relative animate-in fade-in duration-200">
      {/* Search Header */}
      <div className="p-4 sm:p-6 bg-gradient-to-r from-[#240e43] to-[#40136e] border-b border-purple-950/40 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#ea5b0c] text-white rounded-xl flex items-center justify-center shadow-lg shadow-[#ea5b0c]/10">
            <Plane className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold">Đặt Vé Máy Bay</h2>
            <p className="text-[11px] text-purple-300">Kết nối trực tiếp hàng không nội địa & quốc tế</p>
          </div>
        </div>
        <button
          id="close-flight-booking-btn"
          onClick={onClose}
          className="text-xs bg-purple-950 hover:bg-red-950 text-purple-300 hover:text-white px-3 py-1.5 rounded-xl border border-purple-900/50 transition-colors cursor-pointer"
        >
          Trở lại TPBank
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 max-w-4xl mx-auto w-full space-y-6">
        {/* Ticket Confirmed Screen */}
        {bookedTicket ? (
          <div className="max-w-md mx-auto bg-[#1b0a2f] border border-green-500/30 rounded-2xl p-6 shadow-2xl relative animate-in zoom-in-95 duration-200 text-center space-y-5">
            <div className="w-14 h-14 bg-green-500/10 text-green-400 border border-green-500/20 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Xuất Vé Thành Công!</h3>
              <p className="text-xs text-purple-300 mt-1">Hệ thống đã gửi bản in điện tử về ví và tài khoản của quý khách</p>
            </div>

            {/* Electronic Boarding Pass */}
            <div className="bg-white text-[#200e3a] rounded-xl overflow-hidden shadow-xl text-left font-sans">
              <div className="p-4 bg-gradient-to-r from-[#3b1262] to-[#240e43] text-white flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Plane className="w-4 h-4 text-[#ea5b0c]" />
                  <span className="text-xs font-bold font-mono tracking-wider">{bookedTicket.airline}</span>
                </div>
                <span className="text-[10px] bg-[#ea5b0c] text-white px-2 py-0.5 rounded-full font-bold">BOARDING PASS</span>
              </div>

              <div className="p-4 space-y-4">
                <div className="grid grid-cols-3 items-center">
                  <div>
                    <span className="text-[10px] text-gray-400 block font-semibold">ĐIỂM ĐI</span>
                    <span className="text-lg font-extrabold font-mono text-[#200e3a]">{bookedTicket.from}</span>
                  </div>
                  <div className="flex flex-col items-center justify-center">
                    <span className="text-[9px] text-purple-600 font-bold font-mono">{bookedTicket.flightNumber}</span>
                    <ArrowRight className="w-4 h-4 text-purple-600" />
                    <span className="text-[9px] text-gray-400">{bookedTicket.class}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-gray-400 block font-semibold">ĐIỂM ĐẾN</span>
                    <span className="text-lg font-extrabold font-mono text-[#200e3a]">{bookedTicket.to}</span>
                  </div>
                </div>

                <div className="border-t border-dashed border-gray-200 pt-3 grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[10px] text-gray-400 block font-semibold">HÀNH KHÁCH</span>
                    <span className="text-xs font-bold text-gray-800">{bookedTicket.passengerName}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 block font-semibold">SỐ GHẾ / SEAT</span>
                    <span className="text-xs font-bold text-[#ea5b0c] font-mono">{bookedTicket.seatNumber}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 block font-semibold">NGÀY KHỞI HÀNH</span>
                    <span className="text-xs font-bold text-gray-800 font-mono">{bookedTicket.departureDate}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 block font-semibold">GIỜ BAY</span>
                    <span className="text-xs font-bold text-gray-800 font-mono">{bookedTicket.departureTime}</span>
                  </div>
                </div>

                {/* Simulated QR barcode */}
                <div className="border-t border-dashed border-gray-200 pt-4 flex flex-col items-center justify-center">
                  <div className="bg-gray-100 p-2 rounded-lg border border-gray-200 mb-1.5">
                    <div className="w-32 h-10 bg-[repeating-linear-gradient(90deg,black,black_2px,transparent_2px,transparent_6px)]" />
                  </div>
                  <span className="text-[9px] text-gray-400 font-mono tracking-widest">{bookedTicket.id}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                id="book-another-flight-btn"
                onClick={() => {
                  setBookedTicket(null);
                  setIsSearched(false);
                }}
                className="flex-1 py-2.5 bg-purple-950 hover:bg-purple-900 border border-purple-800/40 text-purple-300 hover:text-white rounded-xl text-xs font-bold transition-all"
              >
                Đặt chuyến khác
              </button>
              <button
                id="done-booking-btn"
                onClick={onClose}
                className="flex-1 py-2.5 bg-[#ea5b0c] hover:bg-[#ff7b2b] text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-[#ea5b0c]/10"
              >
                Về TPBank S-Wallet
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Search Form Card */}
            <div className="bg-[#160d26] border border-purple-950/40 rounded-2xl p-5 sm:p-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 text-purple-600/30 text-8xl font-black select-none pointer-events-none">
                ✈
              </div>
              <form onSubmit={handleSearch} className="space-y-4 relative">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Departure Airport Selector */}
                  <div>
                    <label className="block text-xs font-bold text-purple-300 mb-1.5 uppercase tracking-wider">Điểm khởi hành</label>
                    <div className="relative">
                      <select
                        id="flight-from-select"
                        value={fromAirport}
                        onChange={(e) => setFromAirport(e.target.value)}
                        className="w-full pl-3 pr-8 py-2.5 bg-purple-950/40 border border-purple-900/50 rounded-xl text-xs text-purple-100 focus:outline-none focus:border-purple-500 appearance-none font-semibold"
                      >
                        {AIRPORTS.map(ap => (
                          <option key={ap.code} value={ap.code} className="bg-[#1b0a2f] text-white">{ap.city} - {ap.name}</option>
                        ))}
                      </select>
                      <ChevronRight className="w-4 h-4 text-purple-500 absolute right-3 top-3 rotate-90 pointer-events-none" />
                    </div>
                  </div>

                  {/* Destination Airport Selector */}
                  <div>
                    <label className="block text-xs font-bold text-purple-300 mb-1.5 uppercase tracking-wider">Điểm đến</label>
                    <div className="relative">
                      <select
                        id="flight-to-select"
                        value={toAirport}
                        onChange={(e) => setToAirport(e.target.value)}
                        className="w-full pl-3 pr-8 py-2.5 bg-purple-950/40 border border-purple-900/50 rounded-xl text-xs text-purple-100 focus:outline-none focus:border-purple-500 appearance-none font-semibold"
                      >
                        {AIRPORTS.map(ap => (
                          <option key={ap.code} value={ap.code} className="bg-[#1b0a2f] text-white">{ap.city} - {ap.name}</option>
                        ))}
                      </select>
                      <ChevronRight className="w-4 h-4 text-purple-500 absolute right-3 top-3 rotate-90 pointer-events-none" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Departure Date */}
                  <div>
                    <label className="block text-xs font-bold text-purple-300 mb-1.5 uppercase tracking-wider">Ngày đi</label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-[#ea5b0c] absolute left-3 top-3" />
                      <input
                        id="flight-date-input"
                        type="date"
                        value={departureDate}
                        onChange={(e) => setDepartureDate(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-purple-950/40 border border-purple-900/50 rounded-xl text-xs text-purple-100 font-mono focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  </div>

                  {/* Ticket Class */}
                  <div>
                    <label className="block text-xs font-bold text-purple-300 mb-1.5 uppercase tracking-wider">Hạng vé</label>
                    <div className="flex bg-purple-950/40 p-1 border border-purple-900/50 rounded-xl">
                      <button
                        id="class-economy-btn"
                        type="button"
                        onClick={() => setTicketClass('Economy')}
                        className={`flex-1 text-[10px] font-bold py-1.5 rounded-lg transition-all ${
                          ticketClass === 'Economy' ? 'bg-[#ea5b0c] text-white' : 'text-purple-300 hover:text-white'
                        }`}
                      >
                        Economy
                      </button>
                      <button
                        id="class-business-btn"
                        type="button"
                        onClick={() => setTicketClass('Business')}
                        className={`flex-1 text-[10px] font-bold py-1.5 rounded-lg transition-all ${
                          ticketClass === 'Business' ? 'bg-amber-500 text-[#1b0a2f]' : 'text-purple-300 hover:text-white'
                        }`}
                      >
                        Business
                      </button>
                    </div>
                  </div>

                  {/* Passenger Name */}
                  <div>
                    <label className="block text-xs font-bold text-purple-300 mb-1.5 uppercase tracking-wider">Tên hành khách</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#ea5b0c] absolute left-3 top-3" />
                      <input
                        id="flight-passenger-input"
                        type="text"
                        placeholder="NGUYEN VAN A"
                        value={passengerName}
                        onChange={(e) => setPassengerName(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-purple-950/40 border border-purple-900/50 rounded-xl text-xs text-purple-100 placeholder-purple-500 focus:outline-none focus:border-purple-500 uppercase font-semibold"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    id="search-flights-btn"
                    type="submit"
                    className="w-full py-2.5 bg-[#ea5b0c] hover:bg-[#ff7b2b] text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#ea5b0c]/10 active:scale-95"
                  >
                    <Search className="w-4 h-4" /> Tìm Kiếm Chuyến Bay Phù Hợp
                  </button>
                </div>
              </form>
            </div>

            {/* Flights List Result */}
            {isSearched && (
              <div className="space-y-3 animate-in slide-in-from-bottom-5 duration-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-purple-300 uppercase tracking-widest">Danh sách chuyến bay có sẵn</h3>
                  <span className="text-[10px] bg-purple-950 border border-purple-800 px-2 py-0.5 rounded-full text-purple-300">
                    5 lựa chọn
                  </span>
                </div>

                {mockFlights.map((flight) => {
                  const price = calculatePrice(flight.airline);
                  return (
                    <div
                      id={`flight-card-${flight.id}`}
                      key={flight.id}
                      className="bg-[#160d26] hover:bg-purple-950/20 border border-purple-950/50 hover:border-purple-800/40 p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all"
                    >
                      {/* Left: Airline Brand */}
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{flight.logo}</span>
                        <div>
                          <h4 className="text-sm font-bold text-white">{flight.airline}</h4>
                          <span className="text-[10px] font-mono text-purple-400 bg-purple-950 px-1.5 py-0.5 rounded border border-purple-900/30">
                            {flight.flightNumber}
                          </span>
                        </div>
                      </div>

                      {/* Middle: Flight Schedule Timeline */}
                      <div className="flex-1 grid grid-cols-3 items-center gap-2 max-w-xs">
                        <div className="text-left">
                          <span className="text-sm font-extrabold font-mono text-white">{flight.departureTime}</span>
                          <span className="text-[10px] text-purple-400 block">{fromAirport}</span>
                        </div>
                        <div className="flex flex-col items-center justify-center">
                          <span className="text-[9px] text-purple-500 font-bold font-mono">{flight.duration}</span>
                          <div className="w-full h-0.5 bg-purple-950 relative">
                            <div className="absolute right-0 -top-1 text-[10px] text-purple-500">✈</div>
                          </div>
                          <span className="text-[9px] text-purple-400">Bay thẳng</span>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-extrabold font-mono text-white">{flight.arrivalTime}</span>
                          <span className="text-[10px] text-purple-400 block">{toAirport}</span>
                        </div>
                      </div>

                      {/* Right: Pricing and Booking interaction */}
                      <div className="flex items-center sm:flex-col justify-between w-full sm:w-auto shrink-0 gap-2 border-t sm:border-t-0 border-purple-950/30 pt-3 sm:pt-0">
                        <div className="text-left sm:text-right">
                          <span className="text-[10px] text-purple-400 block">Giá từ</span>
                          <span className="text-sm font-extrabold text-[#ea5b0c] font-mono">{formatVND(price)}</span>
                        </div>
                        <button
                          id={`book-flight-${flight.id}`}
                          onClick={() => handleSelectFlight(flight)}
                          className="px-4 py-1.5 bg-purple-950 hover:bg-[#ea5b0c] text-[#ea5b0c] hover:text-white border border-[#ea5b0c]/30 hover:border-[#ea5b0c] rounded-xl text-xs font-bold transition-all flex items-center gap-1 active:scale-95"
                        >
                          Chọn <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* Checkout Drawer / Modal */}
      {showCheckout && selectedFlight && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#1b0a2f] border border-purple-500/20 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-150">
            {/* Drawer Header */}
            <div className="p-4 bg-[#23153c] border-b border-purple-950/40 flex justify-between items-center">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#ea5b0c]" /> Xác nhận Thanh toán
              </h3>
              <button
                id="close-checkout-modal"
                onClick={() => setShowCheckout(false)}
                className="p-1 hover:bg-purple-950 text-purple-400 hover:text-white rounded-full transition-colors"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="p-6 space-y-4">
              <div className="bg-purple-950/20 border border-purple-900/30 p-3.5 rounded-xl space-y-2">
                <span className="text-[10px] text-purple-400 uppercase tracking-widest font-bold">Chuyến bay lựa chọn</span>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-extrabold text-white">{selectedFlight.airline}</span>
                  <span className="text-xs font-bold font-mono text-[#ea5b0c]">{selectedFlight.flightNumber}</span>
                </div>
                <div className="flex justify-between text-xs text-purple-200">
                  <span>Hành trình:</span>
                  <span className="font-semibold">{fromAirport} ➜ {toAirport}</span>
                </div>
                <div className="flex justify-between text-xs text-purple-200">
                  <span>Thời gian:</span>
                  <span className="font-semibold">{departureDate} • {selectedFlight.departureTime}</span>
                </div>
                <div className="flex justify-between text-xs text-purple-200">
                  <span>Hạng vé:</span>
                  <span className="font-bold text-amber-400">{ticketClass}</span>
                </div>
                <div className="flex justify-between text-xs text-purple-200">
                  <span>Hành khách:</span>
                  <span className="font-bold text-white uppercase">{passengerName}</span>
                </div>
              </div>

              {/* Secure Payment details */}
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-purple-400">Giá vé cơ bản</span>
                  <span className="font-semibold font-mono text-purple-200">{formatVND(calculatePrice(selectedFlight.airline) * 0.9)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-400">Thuế & Phí sân bay</span>
                  <span className="font-semibold font-mono text-purple-200">{formatVND(calculatePrice(selectedFlight.airline) * 0.1)}</span>
                </div>
                <div className="border-t border-purple-950/40 pt-2 flex justify-between items-baseline">
                  <span className="text-purple-400 font-bold">Tổng thanh toán</span>
                  <span id="flight-checkout-total" className="text-lg font-black font-mono text-[#ea5b0c]">
                    {formatVND(calculatePrice(selectedFlight.airline))}
                  </span>
                </div>
              </div>

              {/* Wallet Integration Status */}
              <div className="bg-[#130722] border border-purple-500/10 p-3 rounded-xl space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-purple-300 font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#ea5b0c]" /> Số dư Ví ePay:
                  </span>
                  <span className="font-bold font-mono text-white">{formatVND(walletBalance)}</span>
                </div>
                {walletBalance < calculatePrice(selectedFlight.airline) && (
                  <div className="text-[10px] text-red-400 flex items-center gap-1.5 pt-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" /> Số dư ví không đủ! Vui lòng nạp thêm tiền.
                  </div>
                )}
              </div>
            </div>

            {/* Checkout Actions */}
            <div className="p-4 bg-[#130722] border-t border-purple-950/40">
              <button
                id="confirm-pay-flight-btn"
                onClick={handleConfirmPayment}
                disabled={walletBalance < calculatePrice(selectedFlight.airline)}
                className="w-full py-2.5 bg-[#ea5b0c] hover:bg-[#ff7b2b] disabled:bg-purple-950/60 disabled:text-purple-500 disabled:border-purple-950 disabled:shadow-none text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-[#ea5b0c]/10 flex items-center justify-center gap-1.5"
              >
                <Ticket className="w-4 h-4" /> Xác nhận & Thanh toán ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
