import { Request, Response } from "express";
import trainService from "./train.service";
import type { TrainClass } from "./train.model";

function isValidDate(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isValidClasses(value: unknown): value is TrainClass[] {
    if (!Array.isArray(value)) return false;

    const classCodes = new Set<string>();
    for (const trainClass of value) {
        if (
            !trainClass ||
            typeof trainClass.code !== "string" ||
            !trainClass.code.trim() ||
            typeof trainClass.fareAmount !== "number" ||
            !Number.isFinite(trainClass.fareAmount) ||
            trainClass.fareAmount < 0 ||
            !Array.isArray(trainClass.coaches)
        ) {
            return false;
        }

        const classCode = trainClass.code.trim().toUpperCase();
        if (classCodes.has(classCode)) return false;
        classCodes.add(classCode);

        const coachCodes = new Set<string>();
        for (const coach of trainClass.coaches) {
            if (
                !coach ||
                typeof coach.code !== "string" ||
                !coach.code.trim() ||
                !Array.isArray(coach.seats) ||
                !coach.seats.every(
                    (seat: unknown) => typeof seat === "string" && seat.trim().length > 0
                )
            ) {
                return false;
            }

            const coachCode = coach.code.trim().toUpperCase();
            if (coachCodes.has(coachCode)) return false;
            coachCodes.add(coachCode);

            if (new Set(coach.seats.map((seat: string) => seat.trim().toUpperCase())).size !== coach.seats.length) {
                return false;
            }
        }
    }

    return true;
}

function storedClasses(classes: TrainClass[]): TrainClass[] {
    return classes.map((trainClass) => ({
        code: trainClass.code.trim().toUpperCase(),
        fareAmount: trainClass.fareAmount,
        coaches: trainClass.coaches.map((coach) => ({
            code: coach.code.trim().toUpperCase(),
            seats: coach.seats.map((seat) => seat.trim().toUpperCase()),
        })),
    }));
}

function getConfiguredSeatCount(classes: TrainClass[]) {
    const physicalSeats = new Set<string>();
    for (const trainClass of classes) {
        for (const coach of trainClass.coaches) {
            for (const seat of coach.seats) {
                physicalSeats.add(`${coach.code.trim().toUpperCase()}:${seat.trim().toUpperCase()}`);
            }
        }
    }
    return physicalSeats.size;
}

const getAllTrains = async (req: Request, res: Response) => {
    try {
        const origin =
            typeof req.query.origin === "string" ? req.query.origin : undefined;
        const destination =
            typeof req.query.destination === "string"
                ? req.query.destination
                : undefined;
        const date =
            typeof req.query.date === "string" ? req.query.date.trim() : undefined;
        const seatClass =
            typeof req.query.seatClass === "string"
                ? req.query.seatClass.trim()
                : undefined;

        if (date && !isValidDate(date)) {
            res.status(400).json({ success: false, message: "Invalid journey date" });
            return;
        }

        const trains = await trainService.loadTrainDatas({
            origin,
            destination,
            date,
            seatClass,
        });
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
        const date = typeof req.query.date === "string" ? req.query.date.trim() : undefined;
        if (date && !isValidDate(date)) {
            res.status(400).json({ success: false, message: "Invalid journey date" });
            return;
        }

        const train = await trainService.getSingleTrain(id, date);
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
        if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
            res.status(400).json({ success: false, message: "Train payload must be an object" });
            return;
        }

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
            typeof name !== "string" ||
            !name.trim() ||
            typeof number !== "string" ||
            !number.trim() ||
            typeof origin !== "string" ||
            !origin.trim() ||
            typeof destination !== "string" ||
            !destination.trim() ||
            typeof departureTime !== "string" ||
            !departureTime.trim() ||
            typeof arrivalTime !== "string" ||
            !arrivalTime.trim()
        ) {
            res
                .status(400)
                .json({ success: false, message: "All required fields must be provided" });
            return;
        }

        if (
            fare !== undefined &&
            (!fare || typeof fare !== "object" || Array.isArray(fare))
        ) {
            res.status(400).json({ success: false, message: "Fare must be an object" });
            return;
        }
        const capacity = Number(req.body.capacity);
        const fareAmount =
            fare?.amountMinor === null
                ? Number.NaN
                : Number(fare?.amountMinor ?? 0);
        if (!Number.isInteger(capacity) || capacity < 1 || !Number.isFinite(fareAmount) || fareAmount < 0) {
            res.status(400).json({
                success: false,
                message: "Capacity must be positive and fare must be a non-negative amount",
            });
            return;
        }
        if (req.body.classes !== undefined && !isValidClasses(req.body.classes)) {
            res.status(400).json({ success: false, message: "Invalid train classes" });
            return;
        }
        if (
            Array.isArray(req.body.classes) &&
            getConfiguredSeatCount(req.body.classes) > capacity
        ) {
            res.status(400).json({
                success: false,
                message: "Configured class seats cannot exceed train capacity",
            });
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
            capacity,
            classes:
                req.body.classes === undefined
                    ? undefined
                    : storedClasses(req.body.classes),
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
        if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
            res.status(400).json({ success: false, message: "Train update must be an object" });
            return;
        }

        const id = String(req.params.id);
        for (const field of [
            "name",
            "number",
            "origin",
            "destination",
            "departureTime",
            "arrivalTime",
        ]) {
            if (
                req.body[field] !== undefined &&
                (typeof req.body[field] !== "string" || !req.body[field].trim())
            ) {
                res.status(400).json({
                    success: false,
                    message: `${field} must be a non-empty string`,
                });
                return;
            }
        }
        if (
            req.body.fare !== undefined &&
            (!req.body.fare ||
                typeof req.body.fare !== "object" ||
                Array.isArray(req.body.fare))
        ) {
            res.status(400).json({ success: false, message: "Fare must be an object" });
            return;
        }
        if (
            req.body.capacity !== undefined &&
            (!Number.isInteger(Number(req.body.capacity)) || Number(req.body.capacity) < 1)
        ) {
            res.status(400).json({ success: false, message: "Capacity must be a positive integer" });
            return;
        }
        if (
            req.body.fare?.amountMinor !== undefined &&
            (req.body.fare.amountMinor === null ||
                !Number.isFinite(Number(req.body.fare.amountMinor)) ||
                Number(req.body.fare.amountMinor) < 0)
        ) {
            res.status(400).json({ success: false, message: "Fare must be a non-negative amount" });
            return;
        }
        if (req.body.classes !== undefined && !isValidClasses(req.body.classes)) {
            res.status(400).json({ success: false, message: "Invalid train classes" });
            return;
        }
        if (Array.isArray(req.body.classes)) {
            if (req.body.capacity === undefined) {
                res.status(400).json({
                    success: false,
                    message: "Capacity is required when updating train classes",
                });
                return;
            }
            if (
                getConfiguredSeatCount(req.body.classes) >
                Number(req.body.capacity)
            ) {
                res.status(400).json({
                    success: false,
                    message: "Configured class seats cannot exceed train capacity",
                });
                return;
            }
        }

        const updatePayload = {
            ...req.body,
            ...(req.body.classes === undefined
                ? {}
                : { classes: storedClasses(req.body.classes) }),
        };
        const updated = await trainService.updateTrain(id, updatePayload);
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