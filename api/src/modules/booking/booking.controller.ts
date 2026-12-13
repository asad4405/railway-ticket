import { Request, Response } from "express";
import bookingService, { BookingServiceError } from "./booking.service";

function isValidDate(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function errorResponse(res: Response, error: unknown, fallback: string) {
    const statusCode =
        error instanceof BookingServiceError ? error.statusCode : 500;
    const message = error instanceof Error ? error.message : fallback;
    res.status(statusCode).json({ success: false, message });
}

const getUnavailableSeats = async (req: Request, res: Response) => {
    try {
        const trainId = String(req.params.trainId);
        const date = typeof req.query.date === "string" ? req.query.date.trim() : undefined;
        if (date && !isValidDate(date)) {
            res.status(400).json({ success: false, message: "Invalid journey date" });
            return;
        }

        const seats = await bookingService.getBookedSeatsByTrain(trainId, {
            date,
            seatClassCode:
                typeof req.query.seatClass === "string" ? req.query.seatClass : undefined,
            coachCode:
                typeof req.query.coach === "string" ? req.query.coach : undefined,
        });
        res.status(200).json({ success: true, data: seats });
    } catch (error) {
        errorResponse(res, error, "Failed to fetch seats");
    }
};

const createBooking = async (req: Request, res: Response) => {
    try {
        if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
            res.status(400).json({ success: false, message: "Booking payload must be an object" });
            return;
        }

        const {
            trainId,
            journeyDate,
            seatClassCode,
            coachCode,
            boardingStation,
            destinationStation,
            passengerName,
            passengerEmail,
            passengerPhone,
            seats,
        } = req.body;

        if (
            typeof trainId !== "string" ||
            typeof journeyDate !== "string" ||
            typeof seatClassCode !== "string" ||
            typeof coachCode !== "string" ||
            typeof passengerName !== "string" ||
            typeof passengerEmail !== "string" ||
            !Array.isArray(seats) ||
            !seats.every((seat: unknown) => typeof seat === "string")
        ) {
            res.status(400).json({
                success: false,
                message:
                    "trainId, journeyDate, seatClassCode, coachCode, passenger details, and seats are required",
            });
            return;
        }

        const role = req.get("x-user-role")?.trim().toLowerCase();
        const sessionEmail = req.get("x-user-email")?.trim().toLowerCase();
        if (role && role !== "passenger" && role !== "admin") {
            res.status(403).json({ success: false, message: "Only passengers can book seats" });
            return;
        }
        if (
            role === "passenger" &&
            sessionEmail &&
            String(passengerEmail).trim().toLowerCase() !== sessionEmail
        ) {
            res.status(403).json({
                success: false,
                message: "Booking email must match the signed-in passenger",
            });
            return;
        }

        const booking = await bookingService.initiateBooking({
            trainId: String(trainId),
            journeyDate: String(journeyDate),
            seatClassCode: String(seatClassCode),
            coachCode: String(coachCode),
            boardingStation: boardingStation ? String(boardingStation) : undefined,
            destinationStation: destinationStation
                ? String(destinationStation)
                : undefined,
            passengerName: String(passengerName),
            passengerEmail: String(passengerEmail),
            passengerPhone: passengerPhone ? String(passengerPhone) : undefined,
            seats,
        });

        res.status(201).json({
            success: true,
            message: "Seats locked for 10 minutes. Proceed to payment.",
            data: booking,
        });
    } catch (error) {
        errorResponse(res, error, "Failed to initiate booking");
    }
};

const getMyBookings = async (req: Request, res: Response) => {
    const sessionEmail = req.get("x-user-email")?.trim().toLowerCase();
    const requestedEmail =
        typeof req.query.email === "string"
            ? req.query.email.trim().toLowerCase()
            : "";

    if (!sessionEmail || (requestedEmail && requestedEmail !== sessionEmail)) {
        res.status(403).json({
            success: false,
            message: "Booking email must match the signed-in passenger",
        });
        return;
    }

    try {
        const bookings = await bookingService.getBookingsByEmail(sessionEmail);
        res.status(200).json({ success: true, data: bookings });
    } catch (error) {
        errorResponse(res, error, "Failed to fetch bookings");
    }
};

const getAllBookings = async (req: Request, res: Response) => {
    try {
        const date = typeof req.query.date === "string" ? req.query.date.trim() : undefined;
        if (date && !isValidDate(date)) {
            res.status(400).json({ success: false, message: "Invalid journey date" });
            return;
        }

        const bookings = await bookingService.getAllBookings(date);
        res.status(200).json({ success: true, data: bookings });
    } catch (error) {
        errorResponse(res, error, "Failed to fetch bookings");
    }
};

const verifyBooking = async (req: Request, res: Response) => {
    try {
        const pnr = String(req.params.pnr).trim().toUpperCase();
        const booking = await bookingService.getBookingByPnr(pnr);
        if (!booking) {
            res.status(404).json({ success: false, message: "PNR not found" });
            return;
        }

        res.status(200).json({ success: true, data: booking });
    } catch (error) {
        errorResponse(res, error, "Failed to verify booking");
    }
};

const getSingleBooking = async (req: Request, res: Response) => {
    try {
        const booking = await bookingService.getBookingById(String(req.params.id));
        if (!booking) {
            res.status(404).json({ success: false, message: "Booking not found" });
            return;
        }
        res.status(200).json({ success: true, data: booking });
    } catch (error) {
        errorResponse(res, error, "Failed to fetch booking");
    }
};

export default {
    getUnavailableSeats,
    createBooking,
    getMyBookings,
    getAllBookings,
    verifyBooking,
    getSingleBooking,
};
