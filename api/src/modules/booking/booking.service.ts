import { ObjectId } from "mongodb";
import { trainCollection } from "../train/train.model";
import { Booking, bookingCollection } from "./booking.model";

const getBookedSeatsByTrain = async (trainId: string) => {
    if (!ObjectId.isValid(trainId)) {
        throw new Error("Invalid train ID");
    }

    const nowIso = new Date().toISOString();

    const activeBookings = await bookingCollection
        .find({
            trainId: new ObjectId(trainId),
            $or: [
                { status: "confirmed" },
                { status: "pending_payment", expiresAt: { $gt: nowIso } },
            ],
        })
        .toArray();

    const bookedSeats = new Set<string>();
    for (const booking of activeBookings) {
        for (const seat of booking.seats || []) {
            bookedSeats.add(String(seat).trim().toUpperCase());
        }
    }

    return Array.from(bookedSeats);
};

const initiateBooking = async (payload: {
    trainId: string;
    passengerName: string;
    passengerEmail: string;
    passengerPhone?: string;
    seats: string[];
}) => {
    if (!ObjectId.isValid(payload.trainId)) {
        throw new Error("Invalid train ID");
    }

    const cleanSeats = Array.from(
        new Set((payload.seats || []).map((s) => String(s).trim().toUpperCase()))
    ).filter(Boolean);

    if (cleanSeats.length === 0) {
        throw new Error("Please select at least one seat");
    }

    const train = await trainCollection.findOne({
        _id: new ObjectId(payload.trainId),
    });

    if (!train) {
        throw new Error("Train not found");
    }

    if (cleanSeats.length > (train.capacity ?? 100)) {
        throw new Error("Selected seats exceed train capacity");
    }

    const alreadyTaken = await getBookedSeatsByTrain(payload.trainId);
    const conflict = cleanSeats.find((seat) => alreadyTaken.includes(seat));

    if (conflict) {
        throw new Error(`Seat ${conflict} is already booked or locked`);
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 10 * 60 * 1000).toISOString();
    const unitFareMinor = Number(train.fare?.amountMinor ?? 0);
    const totalAmountMinor = unitFareMinor * cleanSeats.length;
    const tranId = `TXN-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newBooking: Booking = {
        trainId: new ObjectId(payload.trainId),
        trainName: train.name,
        trainNumber: train.number,
        origin: train.origin,
        destination: train.destination,
        departureTime: train.departureTime,
        passengerName: String(payload.passengerName).trim(),
        passengerEmail: String(payload.passengerEmail).trim().toLowerCase(),
        passengerPhone: payload.passengerPhone?.trim() || "",
        seats: cleanSeats,
        unitFareMinor,
        totalAmountMinor,
        currency: "BDT",
        status: "pending_payment",
        tranId,
        expiresAt,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
    };

    const result = await bookingCollection.insertOne(newBooking);
    return { _id: result.insertedId, ...newBooking };
};

const getBookingsByEmail = async (email: string) => {
    return bookingCollection
        .find({ passengerEmail: email.trim().toLowerCase() })
        .sort({ createdAt: -1 })
        .toArray();
};

const getBookingById = async (id: string) => {
    if (!ObjectId.isValid(id)) return null;
    return bookingCollection.findOne({ _id: new ObjectId(id) });
};

export default {
    getBookedSeatsByTrain,
    initiateBooking,
    getBookingsByEmail,
    getBookingById,
};