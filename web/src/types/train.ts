export interface TrainFare {
    amountMinor: number;
    currency: string;
}

export interface TrainCoachOption {
    code: string;
    seats: string[];
    availableSeats?: number;
}

export interface TrainStop {
    station: string;
    arrivalTime: string;
    departureTime: string;
}

export interface TrainStopFare {
    station: string;
    fareAmount: number;
}

export interface TrainClassOption {
    code: string;
    fareAmount: number;
    stopFares?: TrainStopFare[];
    availableSeats?: number;
    searchFareAmount?: number | null;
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
    stops?: TrainStop[];
    searchOrigin?: string;
    searchDestination?: string;
    searchDepartureTime?: string;
    searchArrivalTime?: string;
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
    stops: TrainStop[];
    fareAmount: number;
    capacity: number;
    classes?: TrainClassOption[];
}