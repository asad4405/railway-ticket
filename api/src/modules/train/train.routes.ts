import express, { Router, type Express, type Request, type Response } from 'express';
import trainController from './train.controller';

export const trainRouter = express.Router();

trainRouter.get('/', trainController.getAllTrains);
