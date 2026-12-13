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
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { fetchAllBookings } from "@/lib/actions/booking-api";
import type { BookingItem } from "@/types/booking";

export default async function AdminBookingsPage({
    searchParams,
}: {
    searchParams: Promise<{ role?: string }>;
}) {
    const role = (await searchParams).role;
    let bookings: BookingItem[] = [];
    let error = "";

    if (role === "admin") {
        try {
            bookings = await fetchAllBookings("admin");
        } catch (caught) {
            error = caught instanceof Error ? caught.message : "Could not load bookings.";
        }
    }

    return (
        <main className="container mx-auto space-y-6 px-4 py-8 md:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">All Bookings</h1>
                    <p className="text-sm text-muted-foreground">
                        Live booking records from the railway API.
                    </p>
                </div>
                <Link href="/dashboard" className={buttonVariants({ variant: "outline" })}>
                    Dashboard
                </Link>
            </div>

            {role !== "admin" ? (
                <Alert variant="destructive">
                    <AlertTitle>Administrator role required</AlertTitle>
                    <AlertDescription>
                        Open this view from the administrator dashboard.
                    </AlertDescription>
                </Alert>
            ) : null}
            {error ? (
                <Alert variant="destructive">
                    <AlertTitle>Unable to load bookings</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            ) : null}

            {role === "admin" ? (
                <Card>
                    <CardHeader>
                        <CardTitle>Booking Records</CardTitle>
                        <CardDescription>{bookings.length} records returned</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {bookings.length === 0 && !error ? (
                            <p className="text-sm text-muted-foreground">No bookings found.</p>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>PNR</TableHead>
                                        <TableHead>Passenger</TableHead>
                                        <TableHead>Train</TableHead>
                                        <TableHead>Route</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Seats</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {bookings.map((booking) => (
                                        <TableRow key={booking._id}>
                                            <TableCell className="font-medium">
                                                {booking.pnr ?? booking._id}
                                            </TableCell>
                                            <TableCell>
                                                <div>{booking.passengerName}</div>
                                                <div className="text-xs text-muted-foreground">
                                                    {booking.passengerEmail}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {booking.trainName} ({booking.trainNumber})
                                            </TableCell>
                                            <TableCell>
                                                {booking.origin} → {booking.destination}
                                            </TableCell>
                                            <TableCell>{booking.journeyDate ?? "—"}</TableCell>
                                            <TableCell>
                                                {[booking.coachCode, booking.seats.join(", ")]
                                                    .filter(Boolean)
                                                    .join(" · ")}
                                            </TableCell>
                                            <TableCell>৳ {booking.totalAmountMinor}</TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant={
                                                        booking.status === "confirmed"
                                                            ? "default"
                                                            : "secondary"
                                                    }
                                                >
                                                    {booking.status.replace("_", " ")}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            ) : null}
        </main>
    );
}
