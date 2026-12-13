import { ObjectId } from "mongodb";
import {
    bookingCollection,
    seatLockCollection,
    type Booking,
} from "../booking/booking.model";
import type { Train, TrainClass, TrainCoach } from "./train.model";

export type SeatAvailabilityStatus = "in_progress" | "booked";

export interface SeatAvailability {
    seatCode: string;
    seatClassCode?: string;
    coachCode?: string;
    status: SeatAvailabilityStatus;
}

const SEATS_PER_COACH = 72;

const toNonNegativeInt = (value: unknown) => {
    const number = Number(value);
    return Number.isFinite(number) ? Math.max(0, Math.floor(number)) : 0;
};

const toNonNegativeNumber = (value: unknown) => {
    const number = Number(value);
    return Number.isFinite(number) ? Math.max(0, number) : 0;
};

function parseTime(value: string) {
    const match = value.trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
    if (!match) return null;

    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    const meridiem = match[3]?.toUpperCase();
    if (hours > 23 || minutes > 59) return null;
    if (meridiem) {
        if (hours < 1 || hours > 12) return null;
        hours = (hours % 12) + (meridiem === "PM" ? 12 : 0);
    }

    return hours * 60 + minutes;
}

export function getDurationMinutes(departureTime: string, arrivalTime: string) {
    const departure = parseTime(departureTime);
    const arrival = parseTime(arrivalTime);
    if (departure === null || arrival === null) return null;

    return (arrival - departure + 24 * 60) % (24 * 60);
}

function createCoaches(totalSeats: number, codes?: string[]): TrainCoach[] {
    const coachCount = Math.ceil(totalSeats / SEATS_PER_COACH);
    let remainingSeats = totalSeats;

    return Array.from({ length: coachCount }, (_, index) => {
        const code = codes?.[index]?.trim().toUpperCase() ||
            `C${String(index + 1).padStart(2, "0")}`;
        const seatCount = Math.min(SEATS_PER_COACH, remainingSeats);
        remainingSeats -= seatCount;

        return {
            code,
            seats: Array.from(
                { length: seatCount },
                (_, seatIndex) => `${code}-${String(seatIndex + 1).padStart(2, "0")}`
            ),
        };
    });
}

export function getTrainClassDefinitions(train: Train): TrainClass[] {
    const storedClasses = Array.isArray(train.classes) ? train.classes : [];
    const sourceClasses: TrainClass[] =
        storedClasses.length > 0
            ? storedClasses
            : [
                  {
                      code: "STANDARD",
                      fareAmount: Number(train.fare?.amountMinor ?? 0),
                      coaches: [],
                  },
              ];
    const capacity = toNonNegativeInt(train.capacity);
    const allocatedByClass = sourceClasses.map(
        (_, index) =>
            Math.floor(capacity / sourceClasses.length) +
            (index < capacity % sourceClasses.length ? 1 : 0)
    );

    return sourceClasses
        .map((sourceClass, classIndex) => {
            const code = String(sourceClass?.code ?? "").trim().toUpperCase();
            if (!code) return null;

            const storedCoaches = Array.isArray(sourceClass?.coaches)
                ? sourceClass.coaches
                : [];
            const coachCodes = storedCoaches.map((coach) => String(coach.code ?? ""));
            const hasCompleteSeatData =
                storedCoaches.length > 0 &&
                storedCoaches.every(
                    (coach) =>
                        typeof coach.code === "string" &&
                        coach.code.trim() &&
                        Array.isArray(coach.seats) &&
                        coach.seats.length > 0
                );
            const coaches = hasCompleteSeatData
                ? storedCoaches
                      .map((coach) => ({
                          code: String(coach.code ?? "").trim().toUpperCase(),
                          seats: Array.isArray(coach.seats)
                              ? Array.from(
                                    new Set(
                                        coach.seats
                                            .map((seat) => String(seat).trim().toUpperCase())
                                            .filter(Boolean)
                                    )
                                )
                              : [],
                      }))
                      .filter((coach) => coach.code && coach.seats.length > 0)
                : createCoaches(allocatedByClass[classIndex], coachCodes);

            return {
                code,
                fareAmount: toNonNegativeNumber(
                    sourceClass.fareAmount ?? train.fare?.amountMinor ?? 0
                ),
                ...(Array.isArray(sourceClass.stopFares)
                    ? {
                          stopFares: sourceClass.stopFares.map((stopFare) => ({
                              station: String(stopFare.station ?? "").trim(),
                              fareAmount: toNonNegativeNumber(stopFare.fareAmount),
                          })),
                      }
                    : {}),
                coaches,
            };
        })
        .filter((trainClass): trainClass is TrainClass => trainClass !== null);
}

export function getTrainSegmentFare(
    train: Train,
    trainClass: TrainClass,
    boardingStation: string,
    destinationStation: string
): number | null {
    const stations = [
        train.origin,
        ...(train.stops ?? []).map((stop) => stop.station),
        train.destination,
    ];
    const boardingIndex = stations.findIndex(
        (station) =>
            station.trim().toLowerCase() === boardingStation.trim().toLowerCase()
    );
    const destinationIndex = stations.findIndex(
        (station) =>
            station.trim().toLowerCase() === destinationStation.trim().toLowerCase()
    );

    if (boardingIndex < 0 || destinationIndex <= boardingIndex) return null;

    const cumulativeFare = (stationIndex: number): number | null => {
        if (stationIndex === 0) return 0;
        if (stationIndex === stations.length - 1) return trainClass.fareAmount;

        const stopFare = trainClass.stopFares?.find(
            (item) =>
                item.station.trim().toLowerCase() ===
                stations[stationIndex].trim().toLowerCase()
        );
        return stopFare && Number.isFinite(stopFare.fareAmount)
            ? stopFare.fareAmount
            : null;
    };

    const boardingFare = cumulativeFare(boardingIndex);
    const destinationFare = cumulativeFare(destinationIndex);
    if (
        boardingFare === null ||
        destinationFare === null ||
        destinationFare < boardingFare
    ) {
        return null;
    }

    return destinationFare - boardingFare;
}

function trainIdValues(trainId: string) {
    return ObjectId.isValid(trainId)
        ? [trainId, new ObjectId(trainId)]
        : [trainId];
}

async function loadActiveReservations(trainId: string, date?: string) {
    const now = new Date();
    const nowIso = now.toISOString();
    const bookingClauses: Record<string, unknown>[] = [
        { trainId: { $in: trainIdValues(trainId) } },
        {
            $or: [
                { status: "confirmed" },
                { status: "pending_payment", expiresAt: { $gt: nowIso } },
            ],
        },
    ];

    if (date) {
        bookingClauses.push({
            $or: [{ journeyDate: date }, { journeyDate: { $exists: false } }],
        });
    }

    const [bookings, locks] = await Promise.all([
        bookingCollection.find({ $and: bookingClauses }).toArray(),
        seatLockCollection
            .find({
                trainId: { $in: trainIdValues(trainId) },
                ...(date ? { journeyDate: date } : {}),
                expiresAt: { $gt: now },
            })
            .toArray(),
    ]);

    const seats: SeatAvailability[] = [];
    const passengerEmails = new Set<string>();

    for (const booking of bookings) {
        if (booking.passengerEmail) {
            passengerEmails.add(booking.passengerEmail.trim().toLowerCase());
        }
        for (const seat of booking.seats ?? []) {
            seats.push({
                seatCode: String(seat).trim().toUpperCase(),
                seatClassCode: booking.seatClassCode?.trim().toUpperCase(),
                coachCode: booking.coachCode?.trim().toUpperCase(),
                status: booking.status === "confirmed" ? "booked" : "in_progress",
            });
        }
    }

    for (const lock of locks) {
        seats.push({
            seatCode: lock.seatCode.trim().toUpperCase(),
            seatClassCode: lock.seatClassCode.trim().toUpperCase(),
            coachCode: lock.coachCode.trim().toUpperCase(),
            status: "in_progress",
        });
    }

    return { seats, activeUserCount: passengerEmails.size };
}

export function findSeatAvailability(
    reservations: SeatAvailability[],
    seatCode: string,
    coachCode: string
) {
    const matching = reservations.filter(
        (reservation) =>
            reservation.seatCode === seatCode &&
            (!reservation.coachCode || reservation.coachCode === coachCode)
    );

    return matching.some((reservation) => reservation.status === "booked")
        ? "booked"
        : matching.length > 0
          ? "in_progress"
          : null;
}

export async function getTrainInventory(train: Train, date?: string) {
    const trainId = String(train._id ?? "");
    const classesGeneratedFromCapacity =
        !Array.isArray(train.classes) || train.classes.length === 0;
    const definitions = getTrainClassDefinitions(train);
    const { seats: reservations, activeUserCount } =
        trainId.length > 0
            ? await loadActiveReservations(trainId, date)
            : { seats: [], activeUserCount: 0 };

    const classes = definitions.map((trainClass) => {
        const coaches = trainClass.coaches.map((coach) => {
            const availableSeats = coach.seats.filter(
                (seatCode) =>
                    findSeatAvailability(
                        reservations,
                        seatCode,
                        coach.code
                    ) === null
            ).length;

            return { ...coach, availableSeats };
        });

        return {
            ...trainClass,
            coaches,
            availableSeats: coaches.reduce(
                (total, coach) => total + (coach.availableSeats ?? 0),
                0
            ),
        };
    });

    return {
        classes,
        activeUserCount,
        classesGeneratedFromCapacity,
        durationMinutes: getDurationMinutes(train.departureTime, train.arrivalTime),
    };
}

export async function getTrainSeatAvailability(trainId: string, date?: string) {
    const { seats } = await loadActiveReservations(trainId, date);
    return seats;
}

export function getActiveBookingFilter(trainId: string, date: string) {
    const nowIso = new Date().toISOString();
    const clauses: Record<string, unknown>[] = [
        { trainId: { $in: trainIdValues(trainId) } },
        {
            $or: [
                { status: "confirmed" },
                { status: "pending_payment", expiresAt: { $gt: nowIso } },
            ],
        },
        { $or: [{ journeyDate: date }, { journeyDate: { $exists: false } }] },
    ];

    return { $and: clauses };
}

export function bookingSeatAvailability(booking: Booking): SeatAvailability[] {
    return (booking.seats ?? []).map((seatCode) => ({
        seatCode: String(seatCode).trim().toUpperCase(),
        seatClassCode: booking.seatClassCode?.trim().toUpperCase(),
        coachCode: booking.coachCode?.trim().toUpperCase(),
        status: booking.status === "confirmed" ? "booked" : "in_progress",
    }));
}
