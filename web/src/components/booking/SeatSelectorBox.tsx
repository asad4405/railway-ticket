"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createBookingApi } from "@/lib/actions/booking-api";
import type { TrainItem } from "@/types/train";

const SEAT_ROWS = ["A", "B", "C", "D", "E"];
const SEAT_COLS = [1, 2, 3, 4];

function buildSeatCode(row: string, col: number) {
    return `${row}${col}`;
}

export default function SeatSelectorBox({
    train,
    bookedSeats,
    selectedSeats,
    date,
    seatClass,
}: {
    train: TrainItem;
    bookedSeats: string[];
    selectedSeats: string[];
    date?: string;
    seatClass?: string;
}) {
    const router = useRouter();
    const { data: session } = useSession();

    const allSeats: string[] = [];
    for (const row of SEAT_ROWS) {
        for (const col of SEAT_COLS) {
            allSeats.push(buildSeatCode(row, col));
        }
    }

    const validSelected = selectedSeats.filter(
        (s) => allSeats.includes(s) && !bookedSeats.includes(s)
    );

    const unitFare = Number(train.fare?.amountMinor ?? 0);
    const totalFare = unitFare * validSelected.length;

    function seatToggleHref(code: string) {
        const next = validSelected.includes(code)
            ? validSelected.filter((item) => item !== code)
            : [...validSelected, code];

        const params = new URLSearchParams();
        params.set("trainId", train._id);
        if (next.length > 0) params.set("seats", next.join(","));
        if (date) params.set("date", date);
        if (seatClass) params.set("seatClass", seatClass);

        return `/bookings?${params.toString()}`;
    }

    async function handleSubmit(formData: FormData) {
        const passengerName = String(
            formData.get("passengerName") ?? session?.user?.name ?? ""
        ).trim();
        const passengerEmail = String(
            formData.get("passengerEmail") ?? session?.user?.email ?? ""
        ).trim();
        const passengerPhone = String(formData.get("passengerPhone") ?? "").trim();

        if (!passengerName || !passengerEmail || validSelected.length === 0) {
            router.push(`/bookings?trainId=${train._id}&error=missing_fields`);
            router.refresh();
            return;
        }

        try {
            const res = await createBookingApi({
                trainId: train._id,
                passengerName,
                passengerEmail,
                passengerPhone,
                seats: validSelected,
            });
            const bookingId = res?.data?._id ?? "";
            router.push(`/bookings?bookingId=${bookingId}&status=locked`);
            router.refresh();
        } catch {
            router.push(`/bookings?trainId=${train._id}&error=booking_failed`);
            router.refresh();
        }
    }

    return (
        <Card>
            <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <CardTitle>
                            {train.name} ({train.number})
                        </CardTitle>
                        <CardDescription>
                            {train.origin} → {train.destination} • {train.departureTime} -{" "}
                            {train.arrivalTime} • ৳{unitFare}/seat
                        </CardDescription>
                    </div>
                    <Badge variant="outline">{validSelected.length} selected</Badge>
                </div>
            </CardHeader>

            <CardContent className="space-y-6">
                {/* Legend */}
                <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                        <span className="inline-block h-3.5 w-3.5 rounded border bg-background" />
                        Available
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="inline-block h-3.5 w-3.5 rounded bg-emerald-600" />
                        Selected
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="inline-block h-3.5 w-3.5 rounded bg-muted" />
                        Booked / Locked
                    </span>
                </div>

                {/* Seat Matrix */}
                <div className="max-w-md space-y-2 rounded-xl border bg-muted/20 p-4">
                    {SEAT_ROWS.map((row) => (
                        <div key={row} className="grid grid-cols-5 gap-2">
                            {SEAT_COLS.map((col, idx) => {
                                const code = buildSeatCode(row, col);
                                const isTaken = bookedSeats.includes(code);
                                const isSelected = validSelected.includes(code);

                                return (
                                    <div key={code} className={idx === 1 ? "mr-3" : undefined}>
                                        {isTaken ? (
                                            <button
                                                type="button"
                                                disabled
                                                className="w-full cursor-not-allowed rounded-md border bg-muted px-2 py-2 text-xs font-medium text-muted-foreground opacity-60"
                                            >
                                                {code}
                                            </button>
                                        ) : (
                                            <Link
                                                href={seatToggleHref(code)}
                                                className={
                                                    isSelected
                                                        ? "block w-full rounded-md border border-emerald-600 bg-emerald-600 px-2 py-2 text-center text-xs font-semibold text-white"
                                                        : "block w-full rounded-md border bg-background px-2 py-2 text-center text-xs font-medium hover:border-emerald-500 hover:bg-emerald-50"
                                                }
                                            >
                                                {code}
                                            </Link>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ))}
                </div>

                {/* Passenger Form */}
                <form action={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="space-y-2">
                            <Label htmlFor="passengerName">Passenger Name</Label>
                            <Input
                                id="passengerName"
                                name="passengerName"
                                defaultValue={session?.user?.name ?? ""}
                                placeholder="Your full name"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="passengerEmail">Email Address</Label>
                            <Input
                                id="passengerEmail"
                                name="passengerEmail"
                                type="email"
                                defaultValue={session?.user?.email ?? ""}
                                placeholder="you@example.com"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="passengerPhone">Phone (Optional)</Label>
                            <Input
                                id="passengerPhone"
                                name="passengerPhone"
                                placeholder="017XXXXXXXX"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col justify-between gap-4 rounded-xl border bg-muted/30 p-4 sm:flex-row sm:items-center">
                        <div>
                            <p className="text-xs text-muted-foreground">
                                Seats:{" "}
                                <span className="font-semibold text-foreground">
                                    {validSelected.length > 0 ? validSelected.join(", ") : "None"}
                                </span>
                            </p>
                            <p className="text-base font-bold text-emerald-700">
                                Total: ৳ {totalFare} BDT
                            </p>
                        </div>

                        <Button
                            type="submit"
                            disabled={validSelected.length === 0}
                            className="bg-emerald-600 text-white hover:bg-emerald-700"
                        >
                            Lock Seats & Continue
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}