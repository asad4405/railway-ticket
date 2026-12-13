import express from "express";
import trainController from "./train.controller";

export const trainRouter = express.Router();

trainRouter.get("/", trainController.getAllTrains);
trainRouter.get("/:id", trainController.getTrainById);
trainRouter.post("/", trainController.createTrain);
trainRouter.patch("/:id", trainController.updateTrain);
trainRouter.delete("/:id", trainController.deleteTrain);