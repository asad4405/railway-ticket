import { MongoServerError, ObjectId } from "mongodb";
import { trainCollection } from "../train/train.model";
import {
    findSeatAvailability,
    getTrainClassDefinitions,
    getTrainSegmentFare,
    getTrainSeatAvailability,
} from "../train/train.inventory";
import {
    bookingCollection,
    seatLockCollection,
    type Booking,
} from "./booking.model";

export class BookingServiceError extends Error {
    constructor(
        message: string,
        public readonly statusCode: number = 400
    ) {
        super(message);
        this.name = "BookingServiceError";
    }
}

let seatLockIndexes: Promise<void> | undefined;

function ensureSeatLockIndexes() {
    seatLockIndexes ??= Promise.all([
        seatLockCollection.createIndex(
            {
                trainId: 1,
                journeyDate: 1,
                coachCode: 1,
                seatCode: 1,
            },
            { unique: true, name: "unique_physical_train_seat_per_date" }
        ),
        seatLockCollection.createIndex(
            { expiresAt: 1 },
            { expireAfterSeconds: 0, name: "expire_seat_locks" }
        ),
    ])
        .then(() => undefined)
        .catch((error: unknown) => {
            seatLockIndexes = undefined;
            throw error;
        });

    return seatLockIndexes;
}

function trainIdFilter(trainId: string) {
    const ids: (string | ObjectId)[] = [trainId];
    if (ObjectId.isValid(trainId)) ids.push(new ObjectId(trainId));
    return { _id: { $in: ids } };
}

function isValidJourneyDate(date: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const parsed = new Date(`${date}T00:00:00.000Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

const getBookedSeatsByTrain = async (
    trainId: string,
    options: { date?: string; seatClassCode?: string; coachCode?: string } = {}
) => {
    return getTrainSeatAvailability(trainId, options.date).then((seats) =>
        seats.filter(
            (seat) =>
                (!options.coachCode ||
                    !seat.coachCode ||
                    seat.coachCode === options.coachCode.toUpperCase())
        )
    );
};

const initiateBooking = async (payload: {
    trainId: string;
    journeyDate: string;
    seatClassCode: string;
    coachCode: string;
    boardingStation?: string;
    destinationStation?: string;
    passengerName: string;
    passengerEmail: string;
    passengerPhone?: string;
    seats: string[];
}) => {
    const trainId = payload.trainId.trim();
    const journeyDate = payload.journeyDate.trim();
    const seatClassCode = payload.seatClassCode.trim().toUpperCase();
    const coachCode = payload.coachCode.trim().toUpperCase();
    const passengerName = payload.passengerName.trim();
    const passengerEmail = payload.passengerEmail.trim().toLowerCase();

    if (!trainId) {
        throw new BookingServiceError("Invalid train ID");
    }
    if (!isValidJourneyDate(journeyDate)) {
        throw new BookingServiceError("A valid journey date is required");
    }
    if (!seatClassCode || !coachCode) {
        throw new BookingServiceError("A seat class and coach are required");
    }
    if (!passengerName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(passengerEmail)) {
        throw new BookingServiceError("A passenger name and valid email are required");
    }
    if (!Array.isArray(payload.seats) || payload.seats.length === 0) {
        throw new BookingServiceError("Please select at least one seat");
    }

    const seats = payload.seats.map((seat) => String(seat).trim().toUpperCase());
    if (seats.some((seat) => !seat) || new Set(seats).size !== seats.length) {
        throw new BookingServiceError("Selected seats must be valid and unique");
    }

    const train = await trainCollection.findOne(trainIdFilter(trainId));
    if (!train) throw new BookingServiceError("Train not found", 404);

    const trainCapacity = Number(train.capacity);
    if (!Number.isInteger(trainCapacity) || trainCapacity < 1) {
        throw new BookingServiceError("Train capacity is invalid", 500);
    }

    const trainClasses = getTrainClassDefinitions(train);
    const physicalSeatCount = new Set(
        trainClasses.flatMap((item) =>
            item.coaches.flatMap((itemCoach) =>
                itemCoach.seats.map(
                    (seat) => `${itemCoach.code.toUpperCase()}:${seat.toUpperCase()}`
                )
            )
        )
    ).size;
    if (physicalSeatCount > trainCapacity) {
        throw new BookingServiceError(
            "Train seat inventory exceeds its configured capacity",
            409
        );
    }

    const trainClass = trainClasses.find((item) => item.code === seatClassCode);
    if (!trainClass) throw new BookingServiceError("Selected class does not exist");

    const coach = trainClass.coaches.find((item) => item.code === coachCode);
    if (!coach) throw new BookingServiceError("Selected coach does not exist");

    if (seats.some((seat) => !coach.seats.includes(seat))) {
        throw new BookingServiceError("One or more selected seats do not exist in this coach");
    }

    if (seats.length > trainCapacity) {
        throw new BookingServiceError("Selected seats exceed train capacity");
    }
    const boardingStation = payload.boardingStation?.trim();
    const destinationStation = payload.destinationStation?.trim();
    const routePoints: {
        station: string;
        arrivalTime?: string;
        departureTime?: string;
    }[] = [
        { station: train.origin, departureTime: train.departureTime },
        ...(train.stops ?? []),
        { station: train.destination, arrivalTime: train.arrivalTime },
    ];
    const boardingIndex = routePoints.findIndex(
        (point) =>
            point.station.trim().toLowerCase() ===
            (boardingStation || train.origin).trim().toLowerCase()
    );
    const destinationIndex = routePoints.findIndex(
        (point) =>
            point.station.trim().toLowerCase() ===
            (destinationStation || train.destination).trim().toLowerCase()
    );
    if (boardingIndex < 0 || destinationIndex <= boardingIndex) {
        throw new BookingServiceError(
            "Boarding and destination stations must follow the train route"
        );
    }
    const selectedBoardingStation = routePoints[boardingIndex];
    const selectedDestinationStation = routePoints[destinationIndex];
    const selectedDepartureTime =
        selectedBoardingStation.departureTime ??
        selectedBoardingStation.arrivalTime ??
        train.departureTime;
    const selectedArrivalTime =
        selectedDestinationStation.arrivalTime ??
        selectedDestinationStation.departureTime ??
        train.arrivalTime;

    const currentAvailability = await getBookedSeatsByTrain(trainId, {
        date: journeyDate,
        coachCode,
    });
    const conflict = seats.find(
        (seat) =>
            findSeatAvailability(
                currentAvailability,
                seat,
                coachCode
            ) !== null
    );
    if (conflict) {
        throw new BookingServiceError(
            `Seat ${conflict} is already booked or locked`,
            409
        );
    }

    await ensureSeatLockIndexes();
    const trainDatabaseId =
        train._id ?? (ObjectId.isValid(trainId) ? new ObjectId(trainId) : trainId);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 10 * 60 * 1000);
    const bookingId = new ObjectId();
    const unitFareMinor = getTrainSegmentFare(
        train,
        trainClass,
        selectedBoardingStation.station,
        selectedDestinationStation.station
    );
    if (unitFareMinor === null) {
        throw new BookingServiceError(
            "Fare is not configured for this route segment. Please contact the administrator."
        );
    }
    if (!Number.isFinite(unitFareMinor) || unitFareMinor < 0) {
        throw new BookingServiceError("Train fare is invalid", 500);
    }
    const totalAmountMinor = unitFareMinor * seats.length;
    if (!Number.isFinite(totalAmountMinor)) {
        throw new BookingServiceError("Booking total is invalid", 500);
    }

    const booking: Booking = {
        _id: bookingId,
        trainId: trainDatabaseId,
        journeyDate,
        seatClassCode,
        coachCode,
        boardingStation: boardingStation || train.origin,
        destinationStation: destinationStation || train.destination,
        trainName: train.name,
        trainNumber: train.number,
        origin: boardingStation || train.origin,
        destination: destinationStation || train.destination,
        departureTime: selectedDepartureTime,
        arrivalTime: selectedArrivalTime,
        passengerName,
        passengerEmail,
        passengerPhone: payload.passengerPhone?.trim() || "",
        seats,
        unitFareMinor,
        totalAmountMinor,
        currency: "BDT",
        status: "pending_payment",
        pnr: `RS-${bookingId.toHexString().slice(-8).toUpperCase()}`,
        tranId: `TXN-${bookingId.toHexString().toUpperCase()}`,
        expiresAt: expiresAt.toISOString(),
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
    };

    await bookingCollection.insertOne(booking);

    try {
        await seatLockCollection.deleteMany({
            trainId: trainDatabaseId,
            journeyDate,
            expiresAt: { $lte: now },
        });
        await seatLockCollection.insertMany(
            seats.map((seatCode) => ({
                trainId: trainDatabaseId,
                journeyDate,
                seatClassCode,
                coachCode,
                seatCode,
                bookingId,
                expiresAt,
            })),
            { ordered: true }
        );
    } catch (error) {
        await Promise.all([
            seatLockCollection.deleteMany({ bookingId }),
            bookingCollection.deleteOne({ _id: bookingId }),
        ]);
        if (error instanceof MongoServerError && error.code === 11000) {
            throw new BookingServiceError(
                "A selected seat was just booked or locked. Please refresh and choose again.",
                409
            );
        }
        throw error;
    }

    return booking;
};

const getBookingsByEmail = async (email: string) => {
    return bookingCollection
        .find({ passengerEmail: email.trim().toLowerCase() })
        .sort({ createdAt: -1 })
        .toArray();
};

const getAllBookings = async (date?: string) => {
    const query = date
        ? { $or: [{ journeyDate: date }, { journeyDate: { $exists: false } }] }
        : {};
    return bookingCollection.find(query).sort({ createdAt: -1 }).toArray();
};

const getBookingByPnr = async (pnr: string) => {
    return bookingCollection.findOne({ pnr: pnr.trim().toUpperCase() });
};

const getBookingById = async (id: string) => {
    if (!ObjectId.isValid(id)) return null;
    return bookingCollection.findOne({ _id: new ObjectId(id) });
};

export default {
    getBookedSeatsByTrain,
    initiateBooking,
    getBookingsByEmail,
    getAllBookings,
    getBookingByPnr,
    getBookingById,
};
