export interface TrainFare {
    amountMinor: number;
    currency: string;
}

export interface TrainCoachOption {
    code: string;
    seats: string[];
    availableSeats?: number;
}

export interface TrainClassOption {
    code: string;
    fareAmount: number;
    availableSeats?: number;
    coaches: TrainCoachOption[];
}

export interface TrainItem {
    _id: string;
    name: string;
    number: string;
    origin: string;
    destination: string;
    departureTime: string;
    arrivalTime: string;
    fare?: TrainFare;
    capacity?: number;
    confirmedCount?: number;
    classes?: TrainClassOption[];
    classesGeneratedFromCapacity?: boolean;
    activeUserCount?: number;
    durationMinutes?: number | null;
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
    classes?: TrainClassOption[];
}