import { ObjectId, OptionalId } from "mongodb";
import { db } from "../../config/db";

export type BookingStatus = "pending_payment" | "confirmed" | "cancelled";

export interface Booking {
  _id?: ObjectId | string;
  trainId: ObjectId | string;
  journeyDate?: string;
  seatClassCode?: string;
  coachCode?: string;
  boardingStation?: string;
  destinationStation?: string;
  trainName: string;
  trainNumber: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime?: string;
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

export interface SeatLock {
  _id?: ObjectId;
  trainId: ObjectId | string;
  journeyDate: string;
  seatClassCode: string;
  coachCode: string;
  seatCode: string;
  bookingId: ObjectId;
  expiresAt: Date;
}

export const bookingCollection = db.collection<OptionalId<Booking>>("bookings");
export const seatLockCollection = db.collection<OptionalId<SeatLock>>("seatLocks");