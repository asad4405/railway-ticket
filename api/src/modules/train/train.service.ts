import { Train, trainCollection } from './train.model';
import { ObjectId } from "mongodb";
import { getTrainInventory } from "./train.inventory";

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

const exactStationPattern = (value: string) =>
    new RegExp(
        `^${value.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        "i"
    );

const loadTrainDatas = async (filter: TrainFilter = {}) => {
    const query: Record<string, unknown> = {};

    if (filter.origin) {
        query.origin = { $regex: exactStationPattern(filter.origin) };
    }
    if (filter.destination) {
        query.destination = { $regex: exactStationPattern(filter.destination) };
    }

    const trains = await trainCollection.find(query).sort({ createdAt: -1 }).toArray();
    const withInventory = await Promise.all(
        trains.map(async (train) => ({
            ...train,
            ...(await getTrainInventory(train, filter.date)),
        }))
    );

    return filter.seatClass
        ? withInventory.filter((train) =>
              train.classes.some(
                  (trainClass) =>
                      trainClass.code === filter.seatClass?.trim().toUpperCase()
              )
          )
        : withInventory;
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
    getSingleTrain,
    createTrain,
    updateTrain,
    deleteTrain,
};