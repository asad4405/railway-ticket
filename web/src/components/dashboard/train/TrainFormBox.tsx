"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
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
import type { TrainClassOption, TrainFormInput, TrainItem } from "@/types/train";
import type { UserRole } from "@/types/user";

function isTrainClasses(value: unknown): value is TrainClassOption[] {
    return (
        Array.isArray(value) &&
        value.every(
            (item) =>
                item &&
                typeof item.code === "string" &&
                typeof item.fareAmount === "number" &&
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
        train.classes.map(({ code, fareAmount, coaches }) => ({
            code,
            fareAmount,
            coaches: coaches.map(({ code: coachCode, seats }) => ({
                code: coachCode,
                seats,
            })),
        })),
        null,
        2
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
        };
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
                setSaveError("Each class needs a code, fareAmount, and coaches with seat lists.");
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
                                defaultValue={editingTrain?.departureTime ?? ""}
                                placeholder="07:00 AM"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="arrivalTime">Arrival Time</Label>
                            <Input
                                id="arrivalTime"
                                name="arrivalTime"
                                defaultValue={editingTrain?.arrivalTime ?? ""}
                                placeholder="12:15 PM"
                                required
                            />
                        </div>
                    </div>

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
                            placeholder='[{"code":"...","fareAmount":0,"coaches":[{"code":"...","seats":[]}]}]'
                            className="w-full rounded-md border bg-background px-3 py-2 font-mono text-xs focus-visible:ring-2 focus-visible:ring-ring"
                        />
                        <p className="text-xs text-muted-foreground">
                            Leave empty to generate a single class and seat layout from
                            capacity and base fare.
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