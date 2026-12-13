export interface TrainFare {
    amountMinor: number;
    currency: "BDT";
}

export interface TrainItem {
    _id: string;
    name: string;
    number: string;
    origin: string;
    destination: string;
    departureTime: string;
    arrivalTime: string;
    timezone: "Asia/Dhaka";
    fare: TrainFare;
    capacity: number;
    confirmedCount: number;
    createdAt?: string;
    updatedAt?: string;
}

export interface TrainFormInput {
    name: string;
    number: string;
    origin: string;
    destination: string;
    departureTime: string;
    arrivalTime: string;
    fareAmount: number;
    capacity: number;
}