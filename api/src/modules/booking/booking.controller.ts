import { Request, Response } from "express";
import bookingService from "./booking.service";

const getUnavailableSeats = async (req: Request, res: Response) => {
    try {
        const trainId = String(req.params.trainId);
        const bookedSeats = await bookingService.getBookedSeatsByTrain(trainId);
        res.status(200).json({
            success: true,
            data: bookedSeats,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Failed to fetch seats",
        });
    }
};

const createBooking = async (req: Request, res: Response) => {
    try {
        const {
            trainId,
            passengerName,
            passengerEmail,
            passengerPhone,
            seats,
        } = req.body;

        if (!trainId || !passengerName || !passengerEmail || !Array.isArray(seats)) {
            res.status(400).json({
                success: false,
                message: "trainId, passengerName, passengerEmail, and seats are required",
            });
            return;
        }

        const booking = await bookingService.initiateBooking({
            trainId: String(trainId),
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
        res.status(400).json({
            success: false,
            message:
                error instanceof Error ? error.message : "Failed to initiate booking",
        });
    }
};

const getMyBookings = async (req: Request, res: Response) => {
    try {
        const email =
            typeof req.query.email === "string" ? req.query.email : undefined;

        if (!email) {
            res.status(400).json({
                success: false,
                message: "Passenger email query parameter is required",
            });
            return;
        }

        const bookings = await bookingService.getBookingsByEmail(email);
        res.status(200).json({
            success: true,
            data: bookings,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch bookings",
        });
    }
};

const getSingleBooking = async (req: Request, res: Response) => {
    try {
        const id = String(req.params.id);
        const booking = await bookingService.getBookingById(id);

        if (!booking) {
            res.status(404).json({ success: false, message: "Booking not found" });
            return;
        }

        res.status(200).json({ success: true, data: booking });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch booking",
        });
    }
};

export default {
    getUnavailableSeats,
    createBooking,
    getMyBookings,
    getSingleBooking,
};