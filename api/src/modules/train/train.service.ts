import { Train, trainCollection } from './train.model';
import { ObjectId } from "mongodb";
import {
    getTrainInventory,
    getDurationMinutes,
    getTrainSegmentFare,
} from "./train.inventory";

interface TrainFilter {
    origin?: string;
    destination?: string;
    date?: string;
    seatClass?: string;
}

const trainIdFilter = (id: string) => ({
    $or: [
        { _id: id },
        ...(ObjectId.isValid(id) ? [{ _id: new ObjectId(id) }] : []),
    ],
});

interface RoutePoint {
    station: string;
    arrivalTime?: string;
    departureTime?: string;
}

function routePoints(train: Train): RoutePoint[] {
    return [
        { station: train.origin, departureTime: train.departureTime },
        ...(train.stops ?? []),
        { station: train.destination, arrivalTime: train.arrivalTime },
    ];
}

function routeMatch(
    train: Train,
    origin?: string,
    destination?: string
): { origin: RoutePoint; destination: RoutePoint } | null {
    const points = routePoints(train);
    const matchingIndexes = (query: string | undefined, defaultIndex: number) => {
        const normalizedQuery = query?.trim().toLowerCase();
        if (!normalizedQuery) return [defaultIndex];

        return points
            .map((point, index) => ({
                index,
                station: point.station.trim().toLowerCase(),
            }))
            .filter(({ station }) => station.includes(normalizedQuery))
            .sort(
                (left, right) =>
                    Number(right.station === normalizedQuery) -
                        Number(left.station === normalizedQuery) ||
                    left.index - right.index
            )
            .map(({ index }) => index);
    };
    const originIndexes = matchingIndexes(origin, 0);
    const destinationIndexes = matchingIndexes(destination, points.length - 1);
    const normalizedOrigin = origin?.trim().toLowerCase();
    const normalizedDestination = destination?.trim().toLowerCase();
    let bestMatch:
        | { originIndex: number; destinationIndex: number; score: number }
        | undefined;

    for (const originIndex of originIndexes) {
        for (const destinationIndex of destinationIndexes) {
            if (destinationIndex <= originIndex) continue;

            const score =
                Number(
                    Boolean(normalizedOrigin) &&
                        points[originIndex].station.trim().toLowerCase() ===
                            normalizedOrigin
                ) +
                Number(
                    Boolean(normalizedDestination) &&
                        points[destinationIndex].station.trim().toLowerCase() ===
                            normalizedDestination
                );
            if (!bestMatch || score > bestMatch.score) {
                bestMatch = { originIndex, destinationIndex, score };
            }
        }
    }

    if (!bestMatch) return null;
    return {
        origin: points[bestMatch.originIndex],
        destination: points[bestMatch.destinationIndex],
    };
}

const getStationNames = async () => {
    const trains = await trainCollection
        .find({}, { projection: { origin: 1, destination: 1, stops: 1 } })
        .toArray();
    const stations = new Map<string, string>();

    for (const train of trains) {
        for (const station of [
            train.origin,
            ...(train.stops ?? []).map((stop) => stop.station),
            train.destination,
        ]) {
            const name = station.trim();
            if (name) stations.set(name.toLowerCase(), name);
        }
    }

    return [...stations.values()].sort((left, right) =>
        left.localeCompare(right)
    );
};

const loadTrainDatas = async (filter: TrainFilter = {}) => {
    const trains = await trainCollection.find({}).sort({ createdAt: -1 }).toArray();
    const enrichedTrains = await Promise.all(
        trains.map(async (train) => ({
            ...train,
            ...(await getTrainInventory(train, filter.date)),
        }))
    );

    return enrichedTrains.flatMap((train) => {
        const match = routeMatch(train, filter.origin, filter.destination);
        if (!match) return [];

        const classes = train.classes
            .filter((trainClass) =>
                filter.seatClass
                    ? trainClass.code === filter.seatClass.trim().toUpperCase()
                    : true
            )
            .map((trainClass) => ({
                ...trainClass,
                searchFareAmount: getTrainSegmentFare(
                    train,
                    trainClass,
                    match.origin.station,
                    match.destination.station
                ),
            }));
        if (filter.seatClass && classes.length === 0) return [];

        const searchDepartureTime =
            match.origin.departureTime ?? match.origin.arrivalTime ?? train.departureTime;
        const searchArrivalTime =
            match.destination.arrivalTime ??
            match.destination.departureTime ??
            train.arrivalTime;

        return [
            {
                ...train,
                classes,
                searchOrigin: match.origin.station,
                searchDestination: match.destination.station,
                searchDepartureTime,
                searchArrivalTime,
                durationMinutes: getDurationMinutes(
                    searchDepartureTime,
                    searchArrivalTime
                ),
            },
        ];
    });
};

const getSingleTrain = async (id: string, date?: string) => {
    const train = await trainCollection.findOne(trainIdFilter(id));
    if (!train) return null;

    return {
        ...train,
        ...(await getTrainInventory(train, date)),
    };
};

const createTrain = async (payload: Partial<Train>) => {
    const now = new Date().toISOString();

    const newTrain: Train = {
        name: String(payload.name).trim(),
        number: String(payload.number).trim(),
        origin: String(payload.origin).trim(),
        destination: String(payload.destination).trim(),
        departureTime: String(payload.departureTime).trim(),
        arrivalTime: String(payload.arrivalTime).trim(),
        ...(payload.stops ? { stops: payload.stops } : {}),
        timezone: "Asia/Dhaka",
        fare: {
            amountMinor: Number(payload.fare?.amountMinor ?? 0),
            currency: "BDT",
        },
        ...(payload.classes ? { classes: payload.classes } : {}),
        capacity: Number(payload.capacity),
        confirmedCount: 0,
        createdAt: now,
        updatedAt: now,
    };

    const result = await trainCollection.insertOne(newTrain);
    return { _id: result.insertedId, ...newTrain };
};

const updateTrain = async (id: string, payload: Partial<Train>) => {
    const updateFields: Record<string, unknown> = {
        updatedAt: new Date().toISOString(),
    };

    if (payload.name) updateFields.name = String(payload.name).trim();
    if (payload.number) updateFields.number = String(payload.number).trim();
    if (payload.origin) updateFields.origin = String(payload.origin).trim();
    if (payload.destination) updateFields.destination = String(payload.destination).trim();
    if (payload.departureTime) updateFields.departureTime = String(payload.departureTime).trim();
    if (payload.arrivalTime) updateFields.arrivalTime = String(payload.arrivalTime).trim();
    if (payload.stops !== undefined) updateFields.stops = payload.stops;
    if (payload.capacity !== undefined) updateFields.capacity = Number(payload.capacity);
    if (payload.classes !== undefined) updateFields.classes = payload.classes;
    if (payload.fare?.amountMinor !== undefined) {
        updateFields.fare = {
            amountMinor: Number(payload.fare.amountMinor),
            currency: "BDT",
        };
    }

    const filter = trainIdFilter(id);
    const result = await trainCollection.updateOne(filter, { $set: updateFields });

    if (result.matchedCount === 0) return null;
    return trainCollection.findOne(filter);
};

const deleteTrain = async (id: string) => {
    return trainCollection.deleteOne(trainIdFilter(id));
};

export default {
    loadTrainDatas,
    getStationNames,
    getSingleTrain,
    createTrain,
    updateTrain,
    deleteTrain,
};