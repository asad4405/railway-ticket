import { Request, Response } from "express";
import trainService from "./train.service";

const getAllTrains = async (req: Request, res: Response) => {
    try {
        const origin =
            typeof req.query.origin === "string" ? req.query.origin : undefined;
        const destination =
            typeof req.query.destination === "string"
                ? req.query.destination
                : undefined;

        const trains = await trainService.loadTrainDatas({ origin, destination });
        res.status(200).json({
            success: true,
            data: trains,
        });
    } catch (error) {
        res
            .status(500)
            .json({ success: false, message: "Failed to fetch trains", error });
    }
};

const getTrainById = async (req: Request, res: Response) => {
    try {
        const id = String(req.params.id);
        const train = await trainService.getSingleTrain(id);
        if (!train) {
            res.status(404).json({ success: false, message: "Train not found" });
            return;
        }
        res.status(200).json({ success: true, data: train });
    } catch (error) {
        res
            .status(500)
            .json({ success: false, message: "Error fetching train", error });
    }
};

const createTrain = async (req: Request, res: Response) => {
    try {
        const {
            name,
            number,
            origin,
            destination,
            departureTime,
            arrivalTime,
            fare,
        } = req.body;

        if (
            !name ||
            !number ||
            !origin ||
            !destination ||
            !departureTime ||
            !arrivalTime
        ) {
            res
                .status(400)
                .json({ success: false, message: "All required fields must be provided" });
            return;
        }

        const created = await trainService.createTrain({
            name,
            number,
            origin,
            destination,
            departureTime,
            arrivalTime,
            fare,
            capacity: req.body.capacity,
        });

        res.status(201).json({
            success: true,
            message: "Train created successfully",
            data: created,
        });
    } catch (error) {
        res
            .status(500)
            .json({ success: false, message: "Failed to create train", error });
    }
};

const updateTrain = async (req: Request, res: Response) => {
    try {
        const id = String(req.params.id);
        const updated = await trainService.updateTrain(id, req.body);
        if (!updated) {
            res
                .status(404)
                .json({ success: false, message: "Train not found or invalid ID" });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Train updated successfully",
            data: updated,
        });
    } catch (error) {
        console.error("Failed to update train:", error);
        res
            .status(500)
            .json({ success: false, message: "Failed to update train", error });
    }
};

const deleteTrain = async (req: Request, res: Response) => {
    try {
        const id = String(req.params.id);
        const result = await trainService.deleteTrain(id);
        if (!result || result.deletedCount === 0) {
            res.status(404).json({ success: false, message: "Train not found" });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Train deleted successfully",
        });
    } catch (error) {
        res
            .status(500)
            .json({ success: false, message: "Failed to delete train", error });
    }
};

export default {
    getAllTrains,
    getTrainById,
    createTrain,
    updateTrain,
    deleteTrain,
};