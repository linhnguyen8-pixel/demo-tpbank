export interface Transaction {
  id: string;
  type: 'deposit' | 'withdraw' | 'transfer' | 'flight' | 'hotel' | 'receive';
  amount: number;
  description: string;
  timestamp: string;
  referenceCode: string;
  status: 'success' | 'pending' | 'failed';
  sender?: string;
  receiver?: string;
}

export interface FlightBookingData {
  id: string;
  airline: string;
  flightNumber: string;
  from: string;
  to: string;
  departureDate: string;
  departureTime: string;
  arrivalTime: string;
  price: number;
  class: 'Economy' | 'Business';
  passengerName: string;
  seatNumber: string;
  bookingStatus: 'confirmed' | 'cancelled';
}

export interface HotelBookingData {
  id: string;
  hotelName: string;
  location: string;
  checkIn: string;
  checkOut: string;
  roomType: string;
  pricePerNight: number;
  totalNights: number;
  totalPrice: number;
  guestName: string;
  rating: number;
  bookingStatus: 'confirmed' | 'cancelled';
}

export interface PushNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'transaction' | 'system' | 'booking';
}

export interface SavingsBook {
  id: string;
  goalName: string;
  amount: number;
  termMonths: number;
  interestRate: number;
  startDate: string;
  accumulatedInterest: number;
  autoRenew: boolean;
}

