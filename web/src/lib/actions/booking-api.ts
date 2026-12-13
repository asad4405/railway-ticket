import type { BookingItem, CreateBookingInput } from "@/types/booking";

const API_BASE =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export async function fetchBookedSeats(trainId: string): Promise<string[]> {
    const res = await fetch(`${API_BASE}/bookings/seats/${trainId}`, {
        cache: "no-store",
    });
    if (!res.ok) {
        throw new Error("Failed to fetch booked seats");
    }
    const json = await res.json();
    return Array.isArray(json) ? json : (json.data ?? []);
}

export async function createBookingApi(input: CreateBookingInput) {
    const res = await fetch(`${API_BASE}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            trainId: input.trainId,
            passengerName: input.passengerName.trim(),
            passengerEmail: input.passengerEmail.trim(),
            passengerPhone: input.passengerPhone?.trim() || "",
            seats: input.seats,
        }),
    });

    const data = await res.json();
    if (!res.ok) {
        throw new Error(data?.message || "Failed to create booking");
    }
    return data;
}

export async function fetchBookingsByEmail(
    email: string
): Promise<BookingItem[]> {
    if (!email.trim()) return [];
    const params = new URLSearchParams({ email: email.trim() });
    const res = await fetch(`${API_BASE}/bookings/my?${params.toString()}`, {
        cache: "no-store",
    });
    if (!res.ok) {
        throw new Error("Failed to fetch bookings");
    }
    const json = await res.json();
    return Array.isArray(json) ? json : (json.data ?? []);
}