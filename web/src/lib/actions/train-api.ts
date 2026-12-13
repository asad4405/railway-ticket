import type { TrainFormInput, TrainItem } from "@/types/train";

const API_BASE = process.env.NEXT_PUBLIC_API_URL;


export async function fetchTrains(params?: {
    origin?: string;
    destination?: string;
}): Promise<TrainItem[]> {
    const searchParams = new URLSearchParams();
    if (params?.origin?.trim()) searchParams.set("origin", params.origin.trim());
    if (params?.destination?.trim()) {
        searchParams.set("destination", params.destination.trim());
    }

    const query = searchParams.toString();
    const res = await fetch(`${API_BASE}/trains${query ? `?${query}` : ""}`, {
        cache: "no-store",
    });

    if (!res.ok) {
        throw new Error("Failed to fetch trains");
    }

    const json = await res.json();
    return Array.isArray(json) ? json : (json.data ?? []);
}

export async function createTrainApi(input: TrainFormInput) {
    const res = await fetch(`${API_BASE}/trains`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: input.name.trim(),
            number: input.number.trim(),
            origin: input.origin.trim(),
            destination: input.destination.trim(),
            departureTime: input.departureTime.trim(),
            arrivalTime: input.arrivalTime.trim(),
            fare: {
                amountMinor: Number(input.fareAmount),
                currency: "BDT",
            },
            capacity: Number(input.capacity) || 100,
        }),
    });

    const data = await res.json();
    if (!res.ok) {
        throw new Error(data?.message || "Failed to create train");
    }
    return data;
}

export async function updateTrainApi(id: string, input: TrainFormInput) {
    const res = await fetch(`${API_BASE}/trains/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: input.name.trim(),
            number: input.number.trim(),
            origin: input.origin.trim(),
            destination: input.destination.trim(),
            departureTime: input.departureTime.trim(),
            arrivalTime: input.arrivalTime.trim(),
            fare: {
                amountMinor: Number(input.fareAmount),
                currency: "BDT",
            },
            capacity: Number(input.capacity) || 100,
        }),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
        const message =
            typeof data?.message === "string"
                ? data.message
                : "Failed to update train";
        throw new Error(`${message} (HTTP ${res.status})`);
    }
    return data;
}

export async function deleteTrainApi(id: string) {
    const res = await fetch(`${API_BASE}/trains/${id}`, {
        method: "DELETE",
    });

    const data = await res.json();
    if (!res.ok) {
        throw new Error(data?.message || "Failed to delete train");
    }
    return data;
}