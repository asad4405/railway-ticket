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
import { fetchBookingsByEmail } from "@/lib/actions/booking-api";
import type { BookingItem } from "@/types/booking";

function BookingRows({ bookings }: { bookings: BookingItem[] }) {
    return (
        <TableBody>
            {bookings.map((booking) => (
                <TableRow key={booking._id}>
                    <TableCell className="font-medium">{booking.pnr ?? booking._id}</TableCell>
                    <TableCell>
                        {booking.trainName} ({booking.trainNumber})
                    </TableCell>
                    <TableCell>
                        {booking.origin} → {booking.destination}
                    </TableCell>
                    <TableCell>{booking.journeyDate ?? "—"}</TableCell>
                    <TableCell>
                        {[booking.coachCode, booking.seats.join(", ")].filter(Boolean).join(" · ")}
                    </TableCell>
                    <TableCell>৳ {booking.totalAmountMinor}</TableCell>
                    <TableCell>
                        <Badge variant={booking.status === "confirmed" ? "default" : "secondary"}>
                            {booking.status.replace("_", " ")}
                        </Badge>
                    </TableCell>
                </TableRow>
            ))}
        </TableBody>
    );
}

export default async function MyBookingsPage({
    searchParams,
}: {
    searchParams: Promise<{ email?: string }>;
}) {
    const email = (await searchParams).email?.trim() ?? "";
    let bookings: BookingItem[] = [];
    let error = "";

    if (email) {
        try {
            bookings = await fetchBookingsByEmail(email, "passenger");
        } catch (caught) {
            error = caught instanceof Error ? caught.message : "Could not load bookings.";
        }
    }

    return (
        <main className="container mx-auto space-y-6 px-4 py-8 md:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">My Bookings</h1>
                    <p className="text-sm text-muted-foreground">
                        Booking records for {email || "your signed-in account"}.
                    </p>
                </div>
                <Link href="/dashboard" className={buttonVariants({ variant: "outline" })}>
                    Dashboard
                </Link>
            </div>

            {error ? (
                <Alert variant="destructive">
                    <AlertTitle>Unable to load bookings</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            ) : null}

            <Card>
                <CardHeader>
                    <CardTitle>Booking History</CardTitle>
                    <CardDescription>
                        Current seat locks, confirmed tickets, and past bookings.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {!email ? (
                        <p className="text-sm text-muted-foreground">
                            Sign in to view bookings associated with your account.
                        </p>
                    ) : bookings.length === 0 && !error ? (
                        <p className="text-sm text-muted-foreground">
                            No bookings were found for this account.
                        </p>
                    ) : bookings.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>PNR</TableHead>
                                    <TableHead>Train</TableHead>
                                    <TableHead>Route</TableHead>
                                    <TableHead>Journey Date</TableHead>
                                    <TableHead>Seats</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <BookingRows bookings={bookings} />
                        </Table>
                    ) : null}
                </CardContent>
            </Card>
        </main>
    );
}
