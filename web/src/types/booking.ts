export type BookingStatus = "pending_payment" | "confirmed" | "cancelled";

export interface BookingItem {
    _id: string;
    trainId: string;
    trainName: string;
    trainNumber: string;
    origin: string;
    destination: string;
    departureTime: string;
    passengerName: string;
    passengerEmail: string;
    passengerPhone?: string;
    seats: string[];
    unitFareMinor: number;
    totalAmountMinor: number;
    currency: "BDT";
    status: BookingStatus;
    pnr?: string;
    tranId?: string;
    expiresAt: string;
    createdAt: string;
    updatedAt: string;
}

export interface CreateBookingInput {
    trainId: string;
    passengerName: string;
    passengerEmail: string;
    passengerPhone?: string;
    seats: string[];
}