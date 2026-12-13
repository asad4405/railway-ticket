import express from "express";
import bookingController from "./booking.controller";

export const bookingRouter = express.Router();

bookingRouter.get("/seats/:trainId", bookingController.getUnavailableSeats);
bookingRouter.post("/", bookingController.createBooking);
bookingRouter.get("/my", bookingController.getMyBookings);
bookingRouter.get("/:id", bookingController.getSingleBooking);