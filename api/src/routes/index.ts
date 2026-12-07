import express, { Router, type Express, type Request, type Response } from 'express';
import { trainRouter } from '../modules/train/train.routes';


const router = Router();
router.use('/trains', trainRouter);
router.use('/payments', trainRouter);



export default router;