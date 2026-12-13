import type { TrainFormInput, TrainItem } from "@/types/train";
import type { UserRole } from "@/types/user";

const configuredApiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
const API_BASE = configuredApiBase
    ? configuredApiBase.endsWith("/api/v1")
        ? configuredApiBase
        : configuredApiBase.endsWith("/api")
            ? `${configuredApiBase}/v1`
            : `${configuredApiBase}/api/v1`
    : "http://localhost:5000/api/v1";

function adminHeaders(role?: UserRole) {
    return {
        "Content-Type": "application/json",
        ...(role ? { "x-user-role": role } : {}),
    };
}

export async function fetchTrains(params?: {
    origin?: string;
    destination?: string;
    date?: string;
    seatClass?: string;
}): Promise<TrainItem[]> {
    const searchParams = new URLSearchParams();
    if (params?.origin?.trim()) searchParams.set("origin", params.origin.trim());
    if (params?.destination?.trim()) {
        searchParams.set("destination", params.destination.trim());
    }
    if (params?.date?.trim()) searchParams.set("date", params.date.trim());
    if (params?.seatClass?.trim()) {
        searchParams.set("seatClass", params.seatClass.trim());
    }

    const query = searchParams.toString();
    const res = await fetch(`${API_BASE}/trains${query ? `?${query}` : ""}`, {
        cache: "no-store",
    });

    if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || `Failed to fetch trains (HTTP ${res.status})`);
    }

    const json = await res.json();
    return Array.isArray(json) ? json : (json.data ?? []);
}

export async function fetchStationNames(): Promise<string[]> {
    const res = await fetch(`${API_BASE}/trains/stations`, {
        cache: "no-store",
    });

    if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(
            data?.message || `Failed to fetch stations (HTTP ${res.status})`
        );
    }

    const json = await res.json();
    return Array.isArray(json) ? json : (json.data ?? []);
}

export async function createTrainApi(input: TrainFormInput, role?: UserRole) {
    const res = await fetch(`${API_BASE}/trains`, {
        method: "POST",
        headers: adminHeaders(role),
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
            capacity: Number(input.capacity),
            stops: input.stops,
            ...(input.classes ? { classes: input.classes } : {}),
        }),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
        throw new Error(
            data?.message || `Failed to create train (HTTP ${res.status})`
        );
    }
    return data;
}

export async function updateTrainApi(
    id: string,
    input: TrainFormInput,
    role?: UserRole
) {
    const res = await fetch(`${API_BASE}/trains/${id}`, {
        method: "PATCH",
        headers: adminHeaders(role),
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
            capacity: Number(input.capacity),
            stops: input.stops,
            ...(input.classes ? { classes: input.classes } : {}),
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

export async function deleteTrainApi(id: string, role?: UserRole) {
    const res = await fetch(`${API_BASE}/trains/${id}`, {
        method: "DELETE",
        headers: role ? { "x-user-role": role } : undefined,
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
        throw new Error(
            data?.message || `Failed to delete train (HTTP ${res.status})`
        );
    }
    return data;
}