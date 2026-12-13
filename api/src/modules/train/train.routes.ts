import express from "express";
import { requireRole } from "../../middleware/require-role";
import trainController from "./train.controller";

export const trainRouter = express.Router();

trainRouter.get("/", trainController.getAllTrains);
trainRouter.get("/stations", trainController.getStationNames);
trainRouter.get("/:id", trainController.getTrainById);
trainRouter.post("/", requireRole("admin"), trainController.createTrain);
trainRouter.patch("/:id", requireRole("admin"), trainController.updateTrain);
trainRouter.delete("/:id", requireRole("admin"), trainController.deleteTrain);