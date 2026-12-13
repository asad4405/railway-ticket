import Link from "next/link";
import { Plus, Search } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import TrainActionButtons from "@/components/dashboard/train/TrainActionButtons";
import TrainFormBox from "@/components/dashboard/train/TrainFormBox";
import { fetchTrains } from "@/lib/actions/train-api";

export default async function DashboardTrainsPage({
    searchParams,
}: {
    searchParams: Promise<{
        origin?: string;
        destination?: string;
        edit?: string;
        new?: string;
        status?: string;
        error?: string;
    }>;
}) {
    const params = await searchParams;
    const origin = params.origin?.trim() ?? "";
    const destination = params.destination?.trim() ?? "";
    const editId = params.edit?.trim() ?? "";
    const isNewOpen = params.new === "1";

    const trains = await fetchTrains({ origin, destination });
    const editingTrain = editId
        ? (trains.find((t) => t._id === editId) ?? null)
        : null;
    const showForm = isNewOpen || Boolean(editingTrain);

    const statusTextMap: Record<string, string> = {
        created: "New train created successfully.",
        updated: "Train details updated successfully.",
        deleted: "Train deleted successfully.",
    };

    const errorTextMap: Record<string, string> = {
        save_failed: "Could not save train. Please check inputs and try again.",
        delete_failed: "Could not delete train. Please try again.",
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] bg-muted/30">
            <div className="container mx-auto px-4 py-6 md:px-6">
                <div className="flex flex-col rounded-2xl border bg-background shadow-xs md:flex-row md:items-start">
                    <DashboardSidebar role="admin" />

                    <main className="min-w-0 flex-1 space-y-6 p-5 sm:p-6 lg:p-8">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div>
                                <h1 className="text-2xl font-bold tracking-tight">
                                    Manage Trains
                                </h1>
                                <p className="text-sm text-muted-foreground">
                                    Add, edit, search, or delete railway trains.
                                </p>
                            </div>

                            <Link
                                href="/dashboard/trains?new=1"
                                className={buttonVariants({
                                    className:
                                        "gap-2 bg-emerald-600 text-white hover:bg-emerald-700",
                                })}
                            >
                                <Plus className="h-4 w-4" />
                                Add Train
                            </Link>
                        </div>

                        {params.status && statusTextMap[params.status] ? (
                            <Alert className="border-emerald-200 bg-emerald-50 text-emerald-900">
                                <AlertTitle>Success</AlertTitle>
                                <AlertDescription>
                                    {statusTextMap[params.status]}
                                </AlertDescription>
                            </Alert>
                        ) : null}

                        {params.error && errorTextMap[params.error] ? (
                            <Alert variant="destructive">
                                <AlertTitle>Error</AlertTitle>
                                <AlertDescription>
                                    {errorTextMap[params.error]}
                                </AlertDescription>
                            </Alert>
                        ) : null}

                        {showForm ? (
                            <TrainFormBox
                                key={editingTrain?._id ?? "new"}
                                editingTrain={editingTrain}
                            />
                        ) : null}

                        <Card>
                            <CardContent className="pt-5">
                                <form
                                    action="/dashboard/trains"
                                    method="GET"
                                    className="grid grid-cols-1 gap-3 sm:grid-cols-3"
                                >
                                    <Input
                                        name="origin"
                                        defaultValue={origin}
                                        placeholder="Origin (e.g. Dhaka)"
                                    />
                                    <Input
                                        name="destination"
                                        defaultValue={destination}
                                        placeholder="Destination (e.g. Chattogram)"
                                    />
                                    <div className="flex gap-2">
                                        <button
                                            type="submit"
                                            className={buttonVariants({
                                                variant: "secondary",
                                                className: "flex-1 gap-2",
                                            })}
                                        >
                                            <Search className="h-4 w-4" />
                                            Search
                                        </button>
                                        {(origin || destination) && (
                                            <Link
                                                href="/dashboard/trains"
                                                className={buttonVariants({ variant: "outline" })}
                                            >
                                                Reset
                                            </Link>
                                        )}
                                    </div>
                                </form>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>All Trains ({trains.length})</CardTitle>
                                <CardDescription>
                                    Live train records from MongoDB via Express API.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {trains.length === 0 ? (
                                    <p className="py-6 text-sm text-muted-foreground">
                                        No trains found. Click &ldquo;Add Train&rdquo; to create
                                        one.
                                    </p>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>No.</TableHead>
                                                    <TableHead>Train Name</TableHead>
                                                    <TableHead>Route</TableHead>
                                                    <TableHead>Time</TableHead>
                                                    <TableHead>Fare</TableHead>
                                                    <TableHead>Seats</TableHead>
                                                    <TableHead className="text-right">Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {trains.map((train) => (
                                                    <TableRow key={train._id}>
                                                        <TableCell>
                                                            <Badge variant="outline">{train.number}</Badge>
                                                        </TableCell>
                                                        <TableCell className="font-medium">
                                                            {train.name}
                                                        </TableCell>
                                                        <TableCell>
                                                            {[
                                                                train.origin,
                                                                ...(train.stops ?? []).map(
                                                                    (stop) => stop.station
                                                                ),
                                                                train.destination,
                                                            ].join(" → ")}
                                                        </TableCell>
                                                        <TableCell className="text-xs text-muted-foreground">
                                                            {train.departureTime} - {train.arrivalTime}
                                                        </TableCell>
                                                        <TableCell>
                                                            ৳ {train.fare?.amountMinor ?? 0}{" "}
                                                            <span className="text-xs text-muted-foreground">
                                                                {train.fare?.currency || "BDT"}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell>
                                                            {train.confirmedCount ?? 0}/{train.capacity ?? 100}
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            <TrainActionButtons trainId={train._id} />
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </main>
                </div>
            </div>
        </div>
    );
}