import { ObjectId, OptionalId } from "mongodb";
import { db } from "../../config/db";

export interface Train {
  _id?: ObjectId | string;
  name: string;
  number: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  timezone: "Asia/Dhaka";
  fare: {
    amountMinor: number; 
    currency: "BDT";
  };
  classes?: TrainClass[];
  capacity: number; 
  confirmedCount: number; 
  createdAt: string;
  updatedAt: string;
}

export interface TrainCoach {
  code: string;
  seats: string[];
  availableSeats?: number;
}

export interface TrainClass {
  code: string;
  fareAmount: number;
  coaches: TrainCoach[];
  availableSeats?: number;
}

export const trainCollection = db.collection<OptionalId<Train>>("trains");