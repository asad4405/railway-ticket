import express, { Router, type Express, type Request, type Response } from 'express';
import paymentsController from './payments.controller';

export const paymentsRouter = express.Router();

paymentsRouter.get('/', paymentsController.getAllPayments);