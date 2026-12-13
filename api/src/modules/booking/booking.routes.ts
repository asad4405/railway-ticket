import express from "express";
import { requireRole } from "../../middleware/require-role";
import bookingController from "./booking.controller";

export const bookingRouter = express.Router();

bookingRouter.get("/seats/:trainId", bookingController.getUnavailableSeats);
bookingRouter.post("/", bookingController.createBooking);
bookingRouter.get("/my", requireRole("passenger"), bookingController.getMyBookings);
bookingRouter.get(
    "/verify/:pnr",
    requireRole("controller", "admin"),
    bookingController.verifyBooking
);
bookingRouter.get(
    "/",
    requireRole("admin", "controller"),
    bookingController.getAllBookings
);
bookingRouter.get(
    "/:id",
    requireRole("admin", "controller"),
    bookingController.getSingleBooking
);