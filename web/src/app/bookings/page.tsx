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
import { fetchTrains } from "@/lib/actions/train-api";

export default async function BookingsPage({
    searchParams,
}: {
    searchParams: Promise<{
        trainId?: string;
        date?: string;
        seatClass?: string;
        bookingId?: string;
        status?: string;
    }>;
}) {
    const params = await searchParams;
    const trainId = params.trainId?.trim() ?? "";
    const date = params.date?.trim() ?? "";
    const seatClass = params.seatClass?.trim() || "SNIGDHA";
    const bookingId = params.bookingId?.trim() ?? "";

    const trains = await fetchTrains();
    const selectedTrain =
        trains.find((t) => t._id === trainId) ?? trains[0] ?? null;

    return (
        <div className="min-h-[calc(100vh-4rem)] bg-slate-50/70">
            <div className="container mx-auto space-y-6 px-4 py-8 md:px-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                            Booking & Seat Selection
                        </h1>
                        <p className="text-sm text-slate-500">
                            Select a train and coach class to pick seats and lock your ticket.
                        </p>
                    </div>

                    <Link
                        href="/trains/search"
                        className={buttonVariants({ variant: "outline" })}
                    >
                        Browse All Trains
                    </Link>
                </div>

                {params.status === "locked" ? (
                    <Alert className="border-emerald-200 bg-emerald-50 text-emerald-900">
                        <AlertTitle>Seats Locked</AlertTitle>
                        <AlertDescription>
                            Your booking is held for 10 minutes.
                            {bookingId ? ` Booking ID: ${bookingId}` : ""}
                        </AlertDescription>
                    </Alert>
                ) : null}

                {selectedTrain ? (
                    <Card>
                        <CardHeader>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <CardTitle>
                                        {selectedTrain.name} ({selectedTrain.number})
                                    </CardTitle>
                                    <CardDescription>
                                        {selectedTrain.origin} → {selectedTrain.destination} •
                                        Departure: {selectedTrain.departureTime}
                                    </CardDescription>
                                </div>
                                <Badge variant="secondary">{seatClass}</Badge>
                            </div>
                        </CardHeader>

                        <CardContent className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div className="text-sm text-slate-600">
                                Base Fare:{" "}
                                <span className="font-bold text-slate-900">
                                    ৳ {selectedTrain.fare?.amountMinor ?? 0}
                                </span>
                                {date ? ` • Journey Date: ${date}` : ""}
                            </div>

                            <Link
                                href={`/trains/search?trainId=${selectedTrain._id}&seatClass=${encodeURIComponent(
                                    seatClass
                                )}${date ? `&date=${encodeURIComponent(date)}` : ""}&open=1`}
                                className={buttonVariants({
                                    className: "bg-emerald-800 text-white hover:bg-emerald-900",
                                })}
                            >
                                Open Coach & Seat Selector
                            </Link>
                        </CardContent>
                    </Card>
                ) : (
                    <Card>
                        <CardContent className="py-10 text-center text-sm text-slate-500">
                            No trains available right now.
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}