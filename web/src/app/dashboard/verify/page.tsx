import Link from "next/link";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { verifyBookingByPnr } from "@/lib/actions/booking-api";
import type { BookingItem } from "@/types/booking";

export default async function VerifyBookingPage({
    searchParams,
}: {
    searchParams: Promise<{ pnr?: string }>;
}) {
    const pnr = (await searchParams).pnr?.trim() ?? "";
    let booking: BookingItem | null = null;
    let error = "";

    if (pnr) {
        try {
            booking = await verifyBookingByPnr(pnr, "controller");
        } catch (caught) {
            error = caught instanceof Error ? caught.message : "Could not verify this PNR.";
        }
    }

    return (
        <main className="container mx-auto space-y-6 px-4 py-8 md:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Verify PNR</h1>
                    <p className="text-sm text-muted-foreground">
                        Check a ticket against live booking records.
                    </p>
                </div>
                <Link href="/dashboard" className={buttonVariants({ variant: "outline" })}>
                    Dashboard
                </Link>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Ticket Lookup</CardTitle>
                    <CardDescription>Enter a passenger PNR to verify its status.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form action="/dashboard/verify" method="GET" className="flex gap-2">
                        <input
                            name="pnr"
                            defaultValue={pnr}
                            aria-label="Passenger PNR"
                            placeholder="Enter PNR"
                            required
                            className="h-10 min-w-0 flex-1 rounded-md border bg-background px-3 text-sm"
                        />
                        <button
                            type="submit"
                            className={buttonVariants({
                                className: "bg-emerald-700 text-white hover:bg-emerald-800",
                            })}
                        >
                            Verify
                        </button>
                    </form>
                </CardContent>
            </Card>

            {error ? (
                <Alert variant="destructive">
                    <AlertTitle>PNR verification failed</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            ) : null}

            {booking ? (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between gap-2">
                            <span>Booking {booking.pnr}</span>
                            <Badge
                                variant={booking.status === "confirmed" ? "default" : "secondary"}
                            >
                                {booking.status.replace("_", " ")}
                            </Badge>
                        </CardTitle>
                        <CardDescription>
                            {booking.trainName} ({booking.trainNumber}) · {booking.journeyDate} ·{" "}
                            {booking.departureTime}
                            {booking.arrivalTime ? ` – ${booking.arrivalTime}` : ""}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
                        <p>
                            Passenger: <strong>{booking.passengerName}</strong>
                        </p>
                        <p>
                            Route: <strong>{booking.origin} → {booking.destination}</strong>
                        </p>
                        <p>
                            Coach and seats:{" "}
                            <strong>
                                {[booking.coachCode, booking.seats.join(", ")]
                                    .filter(Boolean)
                                    .join(" · ")}
                            </strong>
                        </p>
                        <p>
                            Boarding station: <strong>{booking.boardingStation ?? booking.origin}</strong>
                        </p>
                    </CardContent>
                </Card>
            ) : null}
        </main>
    );
}
