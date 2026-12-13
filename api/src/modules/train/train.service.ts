import { Train, trainCollection } from './train.model';
import { ObjectId } from "mongodb";

interface TrainFilter {
    origin?: string;
    destination?: string;
}

const loadTrainDatas = async (filter: TrainFilter = {}) => {
    const query: Record<string, unknown> = {};

    if (filter.origin) {
        query.origin = { $regex: new RegExp(`^${filter.origin.trim()}$`, "i") };
    }
    if (filter.destination) {
        query.destination = { $regex: new RegExp(`^${filter.destination.trim()}$`, "i") };
    }

    return trainCollection.find(query).sort({ createdAt: -1 }).toArray();
};

const getSingleTrain = async (id: string) => {
    if (!ObjectId.isValid(id)) return null;
    return trainCollection.findOne({ _id: new ObjectId(id) });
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
        capacity: Number(payload.capacity ?? 100),
        confirmedCount: 0,
        createdAt: now,
        updatedAt: now,
    };

    const result = await trainCollection.insertOne(newTrain);
    return { _id: result.insertedId, ...newTrain };
};

const updateTrain = async (id: string, payload: Partial<Train>) => {
    if (!ObjectId.isValid(id)) return null;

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
    if (payload.fare?.amountMinor !== undefined) {
        updateFields["fare.amountMinor"] = Number(payload.fare.amountMinor);
    }

    const result = await trainCollection.findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: updateFields },
        { returnDocument: "after" }
    );

    return result;
};

const deleteTrain = async (id: string) => {
    if (!ObjectId.isValid(id)) return null;
    return trainCollection.deleteOne({ _id: new ObjectId(id) });
};

export default {
    loadTrainDatas,
    getSingleTrain,
    createTrain,
    updateTrain,
    deleteTrain,
};