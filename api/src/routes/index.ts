import express, { Router, type Express, type Request, type Response } from 'express';
import { trainRouter } from '../modules/train/train.routes';
import { bookingRouter } from '../modules/booking/booking.routes';


const router = Router();
router.use('/trains', trainRouter);
router.use('/payments', trainRouter);

//web
router.use("/bookings", bookingRouter);



export default router;