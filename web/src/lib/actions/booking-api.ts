import type {
    BookingItem,
    CreateBookingInput,
    SeatAvailability,
} from "@/types/booking";
import type { UserRole } from "@/types/user";

const configuredApiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
const API_BASE = configuredApiBase
    ? configuredApiBase.endsWith("/api/v1")
        ? configuredApiBase
        : configuredApiBase.endsWith("/api")
            ? `${configuredApiBase}/v1`
            : `${configuredApiBase}/api/v1`
    : "http://localhost:5000/api/v1";

async function readResponse<T>(res: Response): Promise<T> {
    const body = await res.json().catch(() => null);
    if (!res.ok) {
        const message =
            typeof body?.message === "string"
                ? body.message
                : `API request failed (HTTP ${res.status})`;
        throw new Error(message);
    }
    return (body?.data ?? body) as T;
}

export async function fetchSeatAvailability(
    trainId: string,
    params: { date?: string; seatClass?: string; coach?: string } = {}
): Promise<SeatAvailability[]> {
    const search = new URLSearchParams();
    if (params.date) search.set("date", params.date);
    if (params.seatClass) search.set("seatClass", params.seatClass);
    if (params.coach) search.set("coach", params.coach);

    const query = search.toString();
    const res = await fetch(
        `${API_BASE}/bookings/seats/${encodeURIComponent(trainId)}${query ? `?${query}` : ""}`,
        { cache: "no-store" }
    );
    return readResponse<SeatAvailability[]>(res);
}

export async function createBookingApi(
    input: CreateBookingInput,
    role?: UserRole
) {
    const res = await fetch(`${API_BASE}/bookings`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...(role ? { "x-user-role": role } : {}),
            ...(input.passengerEmail
                ? { "x-user-email": input.passengerEmail.trim().toLowerCase() }
                : {}),
        },
        body: JSON.stringify({
            trainId: input.trainId,
            journeyDate: input.journeyDate,
            seatClassCode: input.seatClassCode,
            coachCode: input.coachCode,
            boardingStation: input.boardingStation,
            destinationStation: input.destinationStation,
            passengerName: input.passengerName.trim(),
            passengerEmail: input.passengerEmail.trim().toLowerCase(),
            passengerPhone: input.passengerPhone?.trim() || "",
            seats: input.seats,
        }),
    });

    return readResponse<BookingItem>(res);
}

export async function fetchBookingsByEmail(
    email: string,
    role: UserRole
): Promise<BookingItem[]> {
    if (!email.trim()) return [];
    const params = new URLSearchParams({ email: email.trim() });
    const res = await fetch(`${API_BASE}/bookings/my?${params.toString()}`, {
        cache: "no-store",
        headers: {
            "x-user-role": role,
            "x-user-email": email.trim().toLowerCase(),
        },
    });
    return readResponse<BookingItem[]>(res);
}

export async function fetchAllBookings(
    role: Extract<UserRole, "admin" | "controller">,
    date?: string
): Promise<BookingItem[]> {
    const params = new URLSearchParams();
    if (date) params.set("date", date);
    const query = params.toString();
    const res = await fetch(`${API_BASE}/bookings${query ? `?${query}` : ""}`, {
        cache: "no-store",
        headers: { "x-user-role": role },
    });
    return readResponse<BookingItem[]>(res);
}

export async function verifyBookingByPnr(
    pnr: string,
    role: Extract<UserRole, "admin" | "controller">
): Promise<BookingItem> {
    const res = await fetch(
        `${API_BASE}/bookings/verify/${encodeURIComponent(pnr.trim())}`,
        {
            cache: "no-store",
            headers: { "x-user-role": role },
        }
    );
    return readResponse<BookingItem>(res);
}
