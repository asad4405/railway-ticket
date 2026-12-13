import Link from "next/link";
import { Search } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import CoachSeatDrawer from "@/components/train/search/CoachSeatDrawer";
import TrainResultCard from "@/components/train/search/TrainResultCard";
import { fetchBookedSeats } from "@/lib/actions/booking-api";
import { fetchTrains } from "@/lib/actions/train-api";

export default async function TrainSearchPage({
    searchParams,
}: {
    searchParams: Promise<{
        from?: string;
        to?: string;
        date?: string;
        seatClass?: string;
        trainId?: string;
        coach?: string;
        seats?: string;
        station?: string;
        open?: string;
        bookingId?: string;
        status?: string;
        error?: string;
    }>;
}) {
    const params = await searchParams;
    const from = params.from?.trim() ?? "";
    const to = params.to?.trim() ?? "";
    const date = params.date?.trim() ?? "";
    const seatClass = params.seatClass?.trim() || "SNIGDHA";
    const targetTrainId = params.trainId?.trim() ?? "";
    const coach = params.coach?.trim() || "CHA";
    const boardingStation = params.station?.trim() ?? "";
    const isOpen = params.open === "1";

    const selectedSeats = (params.seats ?? "")
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean);

    const trains = await fetchTrains({
        origin: from,
        destination: to,
    });

    const activeDrawerTrain =
        isOpen && targetTrainId
            ? (trains.find((t) => t._id === targetTrainId) ?? null)
            : null;

    const bookedSeats = activeDrawerTrain
        ? await fetchBookedSeats(activeDrawerTrain._id)
        : [];

    return (
        <div className="min-h-[calc(100vh-4rem)] bg-slate-50/70">
            <div className="container mx-auto space-y-6 px-4 py-8 md:px-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                            Trains ({trains.length})
                        </h1>
                        <p className="text-sm text-slate-500">
                            {from || "All Origins"} → {to || "All Destinations"}
                            {date ? ` • ${date}` : ""}
                        </p>
                    </div>

                    <Link href="/" className={buttonVariants({ variant: "outline" })}>
                        Back to Home
                    </Link>
                </div>

                {params.status === "locked" ? (
                    <Alert className="border-emerald-200 bg-emerald-50 text-emerald-900">
                        <AlertTitle>Seats Locked for Purchase</AlertTitle>
                        <AlertDescription>
                            Your selected seats are locked.
                            {params.bookingId ? ` Booking ID: ${params.bookingId}` : ""}
                        </AlertDescription>
                    </Alert>
                ) : null}

                {params.error === "lock_failed" ? (
                    <Alert variant="destructive">
                        <AlertTitle>Could Not Lock Seats</AlertTitle>
                        <AlertDescription>
                            Selected seats may already be taken. Please pick available seats.
                        </AlertDescription>
                    </Alert>
                ) : null}

                {/* Search Bar */}
                <Card>
                    <CardContent className="pt-5">
                        <form
                            action="/trains/search"
                            method="GET"
                            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end"
                        >
                            <div className="space-y-1.5">
                                <Label htmlFor="from">From Station</Label>
                                <Input
                                    id="from"
                                    name="from"
                                    defaultValue={from}
                                    placeholder="Dhaka"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="to">To Station</Label>
                                <Input
                                    id="to"
                                    name="to"
                                    defaultValue={to}
                                    placeholder="Jamalpur_town"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="date">Journey Date</Label>
                                <Input id="date" name="date" type="date" defaultValue={date} />
                            </div>

                            <Button
                                type="submit"
                                className="bg-emerald-800 text-white hover:bg-emerald-900"
                            >
                                <Search className="mr-2 h-4 w-4" />
                                Search Trains
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Train Cards + Expandable Coach & Seat Matrix */}
                {trains.length === 0 ? (
                    <Card>
                        <CardContent className="py-10 text-center text-sm text-slate-500">
                            No trains found for this search.
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-5">
                        {trains.map((train) => {
                            const isTrainExpanded = activeDrawerTrain?._id === train._id;

                            return (
                                <div key={train._id}>
                                    <TrainResultCard
                                        train={train}
                                        from={from}
                                        to={to}
                                        date={date}
                                        selectedClass={seatClass}
                                        isExpanded={isTrainExpanded}
                                    />

                                    {isTrainExpanded ? (
                                        <CoachSeatDrawer
                                            train={train}
                                            bookedSeats={bookedSeats}
                                            selectedSeats={selectedSeats}
                                            selectedClass={seatClass}
                                            selectedCoach={coach}
                                            boardingStation={boardingStation}
                                            from={from}
                                            to={to}
                                            date={date}
                                        />
                                    ) : null}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}