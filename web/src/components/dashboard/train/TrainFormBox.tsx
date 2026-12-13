"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSession } from "@/lib/auth-client";
import { createTrainApi, updateTrainApi } from "@/lib/actions/train-api";
import type {
    TrainClassOption,
    TrainFormInput,
    TrainItem,
    TrainStop,
} from "@/types/train";
import type { UserRole } from "@/types/user";

function isTrainClasses(value: unknown): value is TrainClassOption[] {
    return (
        Array.isArray(value) &&
        value.every(
            (item) =>
                item &&
                typeof item.code === "string" &&
                typeof item.fareAmount === "number" &&
                (item.stopFares === undefined ||
                    (Array.isArray(item.stopFares) &&
                        item.stopFares.every(
                            (stopFare: unknown) =>
                                !!stopFare &&
                                typeof stopFare === "object" &&
                                "station" in stopFare &&
                                typeof stopFare.station === "string" &&
                                "fareAmount" in stopFare &&
                                typeof stopFare.fareAmount === "number"
                        ))) &&
                Array.isArray(item.coaches) &&
                item.coaches.every(
                    (coach: unknown) =>
                        !!coach &&
                        typeof coach === "object" &&
                        "code" in coach &&
                        typeof coach.code === "string" &&
                        "seats" in coach &&
                        Array.isArray(coach.seats) &&
                        coach.seats.every((seat) => typeof seat === "string")
                )
        )
    );
}

function getStoredClasses(train: TrainItem | null) {
    if (!train || train.classesGeneratedFromCapacity || !train.classes?.length) {
        return "";
    }

    return JSON.stringify(
        train.classes.map(({ code, fareAmount, stopFares, coaches }) => ({
            code,
            fareAmount,
            ...(stopFares ? { stopFares } : {}),
            coaches: coaches.map(({ code: coachCode, seats }) => ({
                code: coachCode,
                seats,
            })),
        })),
        null,
        2
    );
}

function clockInputValue(value?: string) {
    const match = value?.trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
    if (!match) return "";

    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    const meridiem = match[3]?.toUpperCase();
    if (minutes > 59 || hours > 23) return "";
    if (meridiem) {
        if (hours < 1 || hours > 12) return "";
        hours = (hours % 12) + (meridiem === "PM" ? 12 : 0);
    }

    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function isTrainStops(value: unknown): value is TrainStop[] {
    return (
        Array.isArray(value) &&
        value.every(
            (stop) =>
                stop &&
                typeof stop.station === "string" &&
                typeof stop.arrivalTime === "string" &&
                typeof stop.departureTime === "string"
        )
    );
}

export default function TrainFormBox({
    editingTrain,
}: {
    editingTrain: TrainItem | null;
}) {
    const router = useRouter();
    const { data: session } = useSession();
    const [saveError, setSaveError] = useState<string | null>(null);
    const [stops, setStops] = useState<TrainStop[]>(
        () =>
            editingTrain?.stops?.map((stop) => ({
                station: stop.station,
                arrivalTime: clockInputValue(stop.arrivalTime),
                departureTime: clockInputValue(stop.departureTime),
            })) ?? []
    );
    const rawRole = session?.user?.role;
    const userRole: UserRole | undefined =
        rawRole === "admin" || rawRole === "controller" || rawRole === "passenger"
            ? rawRole
            : undefined;

    async function handleSubmit(formData: FormData) {
        setSaveError(null);
        const payload: TrainFormInput = {
            name: String(formData.get("name") ?? ""),
            number: String(formData.get("number") ?? ""),
            origin: String(formData.get("origin") ?? ""),
            destination: String(formData.get("destination") ?? ""),
            departureTime: String(formData.get("departureTime") ?? ""),
            arrivalTime: String(formData.get("arrivalTime") ?? ""),
            fareAmount: Number(formData.get("fareAmount")),
            capacity: Number(formData.get("capacity")),
            stops: [],
        };
        let parsedStops: unknown;
        try {
            parsedStops = JSON.parse(String(formData.get("stopsJson") ?? "[]"));
        } catch {
            setSaveError("Route stops are invalid.");
            return;
        }
        if (!isTrainStops(parsedStops)) {
            setSaveError("Each route stop needs a station and arrival/departure times.");
            return;
        }
        payload.stops = parsedStops;

        const classesJson = String(formData.get("classesJson") ?? "").trim();
        if (classesJson) {
            let parsedClasses: unknown;
            try {
                parsedClasses = JSON.parse(classesJson);
            } catch {
                setSaveError("Classes must be valid JSON.");
                return;
            }
            if (!isTrainClasses(parsedClasses)) {
                setSaveError("Each class needs a code, fareAmount, optional stopFares, and coaches with seat lists.");
                return;
            }
            payload.classes = parsedClasses;
        } else if (editingTrain) {
            payload.classes = [];
        }

        try {
            if (editingTrain) {
                await updateTrainApi(
                    editingTrain._id,
                    payload,
                    userRole
                );
                router.push("/dashboard/trains?status=updated");
            } else {
                await createTrainApi(payload, userRole);
                router.push("/dashboard/trains?status=created");
            }
            router.refresh();
        } catch (error) {
            console.error("Failed to save train:", error);
            setSaveError(
                error instanceof Error ? error.message : "Could not save train."
            );
        }
    }

    function updateStop(
        index: number,
        field: keyof TrainStop,
        value: string
    ) {
        setStops((currentStops) =>
            currentStops.map((stop, stopIndex) =>
                stopIndex === index ? { ...stop, [field]: value } : stop
            )
        );
    }

    return (
        <Card key={editingTrain?._id ?? "new"}>
            <CardHeader>
                <CardTitle>{editingTrain ? "Edit Train" : "Add New Train"}</CardTitle>
                <CardDescription>
                    {editingTrain
                        ? `Updating ${editingTrain.name} (${editingTrain.number})`
                        : "Create a new train with route, schedule, fare, and capacity."}
                </CardDescription>
            </CardHeader>

            <CardContent>
                {saveError ? (
                    <p role="alert" className="mb-4 text-sm text-destructive">
                        {saveError}
                    </p>
                ) : null}
                <form action={handleSubmit} className="space-y-4">
                    <input
                        type="hidden"
                        name="stopsJson"
                        value={JSON.stringify(stops)}
                    />
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="name">Train Name</Label>
                            <Input
                                id="name"
                                name="name"
                                defaultValue={editingTrain?.name ?? ""}
                                placeholder="Suborno Express"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="number">Train Number</Label>
                            <Input
                                id="number"
                                name="number"
                                defaultValue={editingTrain?.number ?? ""}
                                placeholder="701"
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="origin">Origin</Label>
                            <Input
                                id="origin"
                                name="origin"
                                defaultValue={editingTrain?.origin ?? ""}
                                placeholder="Dhaka"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="destination">Destination</Label>
                            <Input
                                id="destination"
                                name="destination"
                                defaultValue={editingTrain?.destination ?? ""}
                                placeholder="Chattogram"
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="departureTime">Departure Time</Label>
                            <Input
                                id="departureTime"
                                name="departureTime"
                                type="time"
                                defaultValue={clockInputValue(editingTrain?.departureTime)}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="arrivalTime">Arrival Time</Label>
                            <Input
                                id="arrivalTime"
                                name="arrivalTime"
                                type="time"
                                defaultValue={clockInputValue(editingTrain?.arrivalTime)}
                                required
                            />
                        </div>
                    </div>

                    <section className="space-y-3 rounded-lg border p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h3 className="text-sm font-semibold">Route Schedule</h3>
                                <p className="text-xs text-muted-foreground">
                                    Add intermediate stations in travel order with their stop times.
                                </p>
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                    setStops((currentStops) => [
                                        ...currentStops,
                                        { station: "", arrivalTime: "", departureTime: "" },
                                    ])
                                }
                            >
                                <Plus className="mr-1 h-4 w-4" />
                                Add Stop
                            </Button>
                        </div>
                        {stops.map((stop, index) => (
                            <div
                                key={index}
                                className="grid gap-3 rounded-md bg-muted/30 p-3 sm:grid-cols-[minmax(0,1fr)_160px_160px_auto] sm:items-end"
                            >
                                <div className="space-y-2">
                                    <Label htmlFor={`stop-station-${index}`}>
                                        Stop {index + 1} Station
                                    </Label>
                                    <Input
                                        id={`stop-station-${index}`}
                                        value={stop.station}
                                        onChange={(event) =>
                                            updateStop(index, "station", event.target.value)
                                        }
                                        placeholder="Station name"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor={`stop-arrival-${index}`}>Arrival</Label>
                                    <Input
                                        id={`stop-arrival-${index}`}
                                        type="time"
                                        value={stop.arrivalTime}
                                        onChange={(event) =>
                                            updateStop(index, "arrivalTime", event.target.value)
                                        }
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor={`stop-departure-${index}`}>Departure</Label>
                                    <Input
                                        id={`stop-departure-${index}`}
                                        type="time"
                                        value={stop.departureTime}
                                        onChange={(event) =>
                                            updateStop(index, "departureTime", event.target.value)
                                        }
                                        required
                                    />
                                </div>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Remove stop ${index + 1}`}
                                    onClick={() =>
                                        setStops((currentStops) =>
                                            currentStops.filter(
                                                (_, stopIndex) => stopIndex !== index
                                            )
                                        )
                                    }
                                >
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                            </div>
                        ))}
                    </section>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="fareAmount">Fare (BDT)</Label>
                            <Input
                                id="fareAmount"
                                name="fareAmount"
                                type="number"
                                min={0}
                                defaultValue={editingTrain?.fare?.amountMinor ?? ""}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="capacity">Capacity</Label>
                            <Input
                                id="capacity"
                                name="capacity"
                                type="number"
                                min={1}
                                defaultValue={editingTrain?.capacity ?? ""}
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="classesJson">Train Classes & Seats (JSON)</Label>
                        <textarea
                            id="classesJson"
                            name="classesJson"
                            defaultValue={getStoredClasses(editingTrain)}
                            rows={6}
                            placeholder='[{"code":"STANDARD","fareAmount":600,"stopFares":[{"station":"Bhairab","fareAmount":150}],"coaches":[{"code":"KA","seats":[]}]}]'
                            className="w-full rounded-md border bg-background px-3 py-2 font-mono text-xs focus-visible:ring-2 focus-visible:ring-ring"
                        />
                        <p className="text-xs text-muted-foreground">
                            For every intermediate stop, enter its cumulative fare from
                            the origin in each class&apos; stopFares array, in route order.
                            The full-route fareAmount is the terminal fare; a segment fare
                            is calculated from the difference. Leave empty to generate a
                            single class and seat layout from capacity and base fare.
                        </p>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <Link
                            href="/dashboard/trains"
                            className={buttonVariants({ variant: "outline" })}
                        >
                            Cancel
                        </Link>
                        <Button
                            type="submit"
                            className="bg-emerald-600 text-white hover:bg-emerald-700"
                        >
                            {editingTrain ? "Update Train" : "Create Train"}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}