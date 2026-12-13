import { Request, Response } from "express";
import trainService from "./train.service";
import type { TrainClass, TrainStop } from "./train.model";

function isValidDate(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function clockMinutes(value: string) {
    const match = value.trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
    if (!match) return null;

    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    const meridiem = match[3]?.toUpperCase();
    if (minutes > 59 || hours > 23) return null;
    if (meridiem) {
        if (hours < 1 || hours > 12) return null;
        hours = (hours % 12) + (meridiem === "PM" ? 12 : 0);
    }

    return hours * 60 + minutes;
}

function normalizeClock(value: string) {
    const minutes = clockMinutes(value);
    if (minutes === null) return value.trim();
    return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(
        minutes % 60
    ).padStart(2, "0")}`;
}

function isValidStops(
    value: unknown,
    origin: string,
    destination: string
): value is TrainStop[] {
    if (!Array.isArray(value)) return false;
    const stations = new Set(
        [origin, destination].map((station) => station.trim().toLowerCase())
    );

    for (const stop of value) {
        if (
            !stop ||
            typeof stop.station !== "string" ||
            !stop.station.trim() ||
            typeof stop.arrivalTime !== "string" ||
            typeof stop.departureTime !== "string" ||
            clockMinutes(stop.arrivalTime) === null ||
            clockMinutes(stop.departureTime) === null
        ) {
            return false;
        }

        const station = stop.station.trim().toLowerCase();
        if (stations.has(station)) return false;
        stations.add(station);
    }

    return true;
}

function isValidRouteSchedule(
    stops: TrainStop[],
    departureTime: string,
    arrivalTime: string
) {
    let previousTime = clockMinutes(departureTime);
    if (previousTime === null) return false;

    for (const stop of stops) {
        let stopArrival = clockMinutes(stop.arrivalTime);
        let stopDeparture = clockMinutes(stop.departureTime);
        if (stopArrival === null || stopDeparture === null) return false;
        while (stopArrival < previousTime) stopArrival += 24 * 60;
        while (stopDeparture < stopArrival) stopDeparture += 24 * 60;
        previousTime = stopDeparture;
    }

    let terminalArrival = clockMinutes(arrivalTime);
    if (terminalArrival === null) return false;
    while (terminalArrival < previousTime) terminalArrival += 24 * 60;
    return terminalArrival >= previousTime;
}

function storedStops(stops: TrainStop[]): TrainStop[] {
    return stops.map((stop) => ({
        station: stop.station.trim(),
        arrivalTime: normalizeClock(stop.arrivalTime),
        departureTime: normalizeClock(stop.departureTime),
    }));
}

function isValidClasses(
    value: unknown,
    stops: TrainStop[] = []
): value is TrainClass[] {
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

        if (stops.length > 0) {
            if (
                !Array.isArray(trainClass.stopFares) ||
                trainClass.stopFares.length !== stops.length
            ) {
                return false;
            }

            let previousFare = 0;
            for (const [index, stopFare] of trainClass.stopFares.entries()) {
                if (
                    !stopFare ||
                    typeof stopFare.station !== "string" ||
                    stopFare.station.trim().toLowerCase() !==
                        stops[index].station.trim().toLowerCase() ||
                    typeof stopFare.fareAmount !== "number" ||
                    !Number.isFinite(stopFare.fareAmount) ||
                    stopFare.fareAmount < previousFare ||
                    stopFare.fareAmount > trainClass.fareAmount
                ) {
                    return false;
                }
                previousFare = stopFare.fareAmount;
            }
        } else if (
            trainClass.stopFares !== undefined &&
            (!Array.isArray(trainClass.stopFares) || trainClass.stopFares.length > 0)
        ) {
            return false;
        }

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
        ...(trainClass.stopFares
            ? {
                  stopFares: trainClass.stopFares.map((stopFare) => ({
                      station: stopFare.station.trim(),
                      fareAmount: stopFare.fareAmount,
                  })),
              }
            : {}),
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

const getStationNames = async (_req: Request, res: Response) => {
    try {
        const stations = await trainService.getStationNames();
        res.status(200).json({ success: true, data: stations });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch stations",
            error,
        });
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
            clockMinutes(departureTime) === null ||
            clockMinutes(arrivalTime) === null
        ) {
            res.status(400).json({
                success: false,
                message: "Departure and arrival times must be valid clock times",
            });
            return;
        }
        const stops = req.body.stops ?? [];
        if (
            !isValidStops(stops, origin, destination) ||
            !isValidRouteSchedule(stops, departureTime, arrivalTime)
        ) {
            res.status(400).json({
                success: false,
                message: "Route stops and their arrival/departure times are invalid",
            });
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
        if (
            req.body.classes !== undefined &&
            !isValidClasses(req.body.classes, stops)
        ) {
            res.status(400).json({
                success: false,
                message:
                    "Invalid train classes or stop fares. Configure one cumulative fare per intermediate station, in route order, not exceeding the full-route fare.",
            });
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
            departureTime: normalizeClock(departureTime),
            arrivalTime: normalizeClock(arrivalTime),
            stops: storedStops(stops),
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
        const existing = await trainService.getSingleTrain(id);
        if (!existing) {
            res.status(404).json({ success: false, message: "Train not found or invalid ID" });
            return;
        }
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
        const origin =
            typeof req.body.origin === "string" ? req.body.origin : existing.origin;
        const destination =
            typeof req.body.destination === "string"
                ? req.body.destination
                : existing.destination;
        const departureTime =
            typeof req.body.departureTime === "string"
                ? req.body.departureTime
                : existing.departureTime;
        const arrivalTime =
            typeof req.body.arrivalTime === "string"
                ? req.body.arrivalTime
                : existing.arrivalTime;
        const stops = req.body.stops ?? existing.stops ?? [];
        if (
            !isValidStops(stops, origin, destination) ||
            !isValidRouteSchedule(stops, departureTime, arrivalTime)
        ) {
            res.status(400).json({
                success: false,
                message: "Route stops and their arrival/departure times are invalid",
            });
            return;
        }
        if (
            req.body.stops !== undefined &&
            req.body.classes === undefined &&
            !isValidClasses(existing.classes ?? [], stops)
        ) {
            res.status(400).json({
                success: false,
                message:
                    "Updating intermediate stations requires updating cumulative stop fares for every train class.",
            });
            return;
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
        if (
            req.body.classes !== undefined &&
            !isValidClasses(req.body.classes, stops)
        ) {
            res.status(400).json({
                success: false,
                message:
                    "Invalid train classes or stop fares. Configure one cumulative fare per intermediate station, in route order, not exceeding the full-route fare.",
            });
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
            ...(req.body.departureTime !== undefined
                ? { departureTime: normalizeClock(departureTime) }
                : {}),
            ...(req.body.arrivalTime !== undefined
                ? { arrivalTime: normalizeClock(arrivalTime) }
                : {}),
            ...(req.body.stops !== undefined ? { stops: storedStops(stops) } : {}),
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
    getStationNames,
    getTrainById,
    createTrain,
    updateTrain,
    deleteTrain,
};