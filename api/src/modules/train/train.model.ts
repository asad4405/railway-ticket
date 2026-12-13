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
  capacity: number; 
  confirmedCount: number; 
  createdAt: string;
  updatedAt: string;
}

export const trainCollection = db.collection<OptionalId<Train>>("trains");