import Link from "next/link";
import { Search } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import CoachSeatDrawer from "@/components/train/search/CoachSeatDrawer";
import TrainResultCard from "@/components/train/search/TrainResultCard";
import { fetchSeatAvailability } from "@/lib/actions/booking-api";
import { fetchStationNames, fetchTrains } from "@/lib/actions/train-api";
import type { SeatAvailability } from "@/types/booking";
import type { TrainItem } from "@/types/train";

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
        toStation?: string;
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
    const seatClass = params.seatClass?.trim() ?? "";
    const targetTrainId = params.trainId?.trim() ?? "";
    const coach = params.coach?.trim() ?? "";
    const boardingStation = params.station?.trim() ?? "";
    const alightingStation = params.toStation?.trim() ?? "";
    const isOpen = params.open === "1";

    const selectedSeats = (params.seats ?? "")
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean);

    let trains: TrainItem[] = [];
    let stations: string[] = [];
    let loadError = "";
    let stationLoadError = "";
    const [trainsResult, stationsResult] = await Promise.allSettled([
        fetchTrains({
            origin: from,
            destination: to,
            date,
            seatClass,
        }),
        fetchStationNames(),
    ]);
    if (trainsResult.status === "fulfilled") {
        trains = trainsResult.value;
    } else {
        loadError =
            trainsResult.reason instanceof Error
                ? trainsResult.reason.message
                : "Could not load train schedules.";
    }
    if (stationsResult.status === "fulfilled") {
        stations = stationsResult.value;
    } else {
        stationLoadError =
            stationsResult.reason instanceof Error
                ? stationsResult.reason.message
                : "Could not load station suggestions.";
    }

    const activeDrawerTrain =
        isOpen && targetTrainId
            ? (trains.find((t) => t._id === targetTrainId) ?? null)
            : null;

    let seatAvailability: SeatAvailability[] = [];
    let seatAvailabilityError = "";
    if (activeDrawerTrain) {
        try {
            seatAvailability = await fetchSeatAvailability(activeDrawerTrain._id, {
                date,
                seatClass,
                coach,
            });
        } catch (error) {
            seatAvailabilityError =
                error instanceof Error ? error.message : "Could not load seat availability.";
            loadError = seatAvailabilityError;
        }
    }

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

                {params.error ? (
                    <Alert variant="destructive">
                        <AlertTitle>Could Not Lock Seats</AlertTitle>
                        <AlertDescription>
                            {params.error}
                        </AlertDescription>
                    </Alert>
                ) : null}
                {loadError ? (
                    <Alert variant="destructive">
                        <AlertTitle>Could not load live data</AlertTitle>
                        <AlertDescription>{loadError}</AlertDescription>
                    </Alert>
                ) : null}

                {/* Search Bar */}
                <Card>
                    <CardContent className="pt-5">
                        <form
                            action="/trains/search"
                            method="GET"
                            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
                        >
                            <div className="space-y-1.5">
                                <Label htmlFor="from">From Station</Label>
                                <Input
                                    id="from"
                                    name="from"
                                    defaultValue={from}
                                    list="station-suggestions"
                                    placeholder="Dhaka"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="to">To Station</Label>
                                <Input
                                    id="to"
                                    name="to"
                                    defaultValue={to}
                                    list="station-suggestions"
                                    placeholder="Jamalpur_town"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="date">Journey Date</Label>
                                <Input
                                    id="date"
                                    name="date"
                                    type="date"
                                    defaultValue={date}
                                    required
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="seatClass">Class (optional)</Label>
                                <Input
                                    id="seatClass"
                                    name="seatClass"
                                    defaultValue={seatClass}
                                    placeholder="Any class"
                                />
                            </div>

                            <Button
                                type="submit"
                                className="bg-emerald-800 text-white hover:bg-emerald-900"
                            >
                                <Search className="mr-2 h-4 w-4" />
                                Search Trains
                            </Button>
                        </form>
                        <datalist id="station-suggestions">
                            {stations.map((station) => (
                                <option key={station} value={station} />
                            ))}
                        </datalist>
                        {stationLoadError ? (
                            <p role="alert" className="mt-3 text-sm text-destructive">
                                Station suggestions unavailable: {stationLoadError}
                            </p>
                        ) : null}
                    </CardContent>
                </Card>

                {/* Train Cards + Expandable Coach & Seat Matrix */}
                {trains.length === 0 && !loadError ? (
                    <Card>
                        <CardContent className="py-10 text-center text-sm text-slate-500">
                            No trains found for this search.
                        </CardContent>
                    </Card>
                ) : trains.length > 0 ? (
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
                                        seatAvailabilityError ? (
                                            <Alert variant="destructive" className="mt-4">
                                                <AlertTitle>Seat availability unavailable</AlertTitle>
                                                <AlertDescription>
                                                    {seatAvailabilityError}
                                                </AlertDescription>
                                            </Alert>
                                        ) : (
                                            <CoachSeatDrawer
                                                train={train}
                                                selectedSeats={selectedSeats}
                                                seatAvailability={seatAvailability}
                                                selectedClass={seatClass}
                                                selectedCoach={coach}
                                                boardingStation={boardingStation}
                                                alightingStation={alightingStation}
                                                from={from}
                                                to={to}
                                                date={date}
                                            />
                                        )
                                    ) : null}
                                </div>
                            );
                        })}
                    </div>
                ) : null}
            </div>
        </div>
    );
}