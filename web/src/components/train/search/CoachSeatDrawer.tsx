"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { createBookingApi } from "@/lib/actions/booking-api";
import {
    getDynamicTrainClasses,
    getTrainClassSegmentFare,
} from "@/lib/actions/train-classes";
import { cn } from "@/lib/utils";
import type { SeatAvailability } from "@/types/booking";
import type { TrainItem } from "@/types/train";
import type { UserRole } from "@/types/user";

export default function CoachSeatDrawer({
    train,
    seatAvailability,
    selectedSeats,
    selectedClass,
    selectedCoach,
    boardingStation,
    alightingStation,
    from,
    to,
    date,
}: {
    train: TrainItem;
    seatAvailability: SeatAvailability[];
    selectedSeats: string[];
    selectedClass: string;
    selectedCoach: string;
    boardingStation: string;
    alightingStation: string;
    from: string;
    to: string;
    date: string;
}) {
    const router = useRouter();
    const { data: session } = useSession();

    const classes = getDynamicTrainClasses(train);
    const currentClassObj =
        classes.find((c) => c.code === selectedClass.toUpperCase()) ?? classes[0];

    const coaches = currentClassObj?.coaches ?? [];
    const activeCoachObj =
        coaches.find((c) => c.code === selectedCoach.toUpperCase()) ?? coaches[0];

    const activeCoachCode = activeCoachObj?.code ?? "";
    const coachSeats = activeCoachObj?.seats ?? [];

    function getSeatStatus(seatCode: string) {
        const seat = seatCode.trim().toUpperCase();
        const matches = seatAvailability.filter(
            (availability) =>
                availability.seatCode.trim().toUpperCase() === seat &&
                (!availability.coachCode ||
                    availability.coachCode.toUpperCase() === activeCoachCode)
        );
        if (matches.some((item) => item.status === "booked")) return "booked";
        if (matches.length > 0) return "in_progress";
        return null;
    }

    const validSelected = selectedSeats.filter(
        (seat) =>
            coachSeats.includes(seat) &&
            getSeatStatus(seat) === null
    );

    function makeUrl(overrides: Record<string, string | undefined>) {
        const params = new URLSearchParams();
        if (from) params.set("from", from);
        if (to) params.set("to", to);
        const nextDate = overrides.date ?? date;
        if (nextDate) params.set("date", nextDate);
        params.set("trainId", train._id);
        params.set(
            "seatClass",
            overrides.seatClass ?? currentClassObj?.code ?? ""
        );
        params.set("coach", overrides.coach ?? activeCoachCode);
        params.set("open", overrides.open ?? "1");

        const nextSeats =
            overrides.seats !== undefined ? overrides.seats : validSelected.join(",");
        if (nextSeats) params.set("seats", nextSeats);

        const nextStation =
            overrides.station !== undefined ? overrides.station : boardingStation;
        if (nextStation) params.set("station", nextStation);
        const nextDestinationStation =
            overrides.toStation !== undefined
                ? overrides.toStation
                : alightingStation;
        if (nextDestinationStation) {
            params.set("toStation", nextDestinationStation);
        }

        return `/trains/search?${params.toString()}`;
    }

    function seatToggleHref(seatCode: string) {
        const next = validSelected.includes(seatCode)
            ? validSelected.filter((item) => item !== seatCode)
            : [...validSelected, seatCode];
        return makeUrl({ seats: next.join(",") });
    }

    async function handleContinuePurchase(formData: FormData) {
        if (validSelected.length === 0) return;

        const journeyDate = date || String(formData.get("journeyDate") ?? "").trim();
        const station = String(formData.get("station") ?? defaultStation).trim();
        const destinationStation = String(
            formData.get("destinationStation") ?? defaultDestinationStation
        ).trim();
        const passengerName = session?.user?.name?.trim() ||
            String(formData.get("passengerName") ?? "").trim();
        const passengerEmail = session?.user?.email?.trim() ||
            String(formData.get("passengerEmail") ?? "").trim();
        const rawRole = session?.user?.role;
        const userRole: UserRole | undefined =
            rawRole === "admin" || rawRole === "controller" || rawRole === "passenger"
                ? rawRole
                : undefined;

        if (!journeyDate || !passengerName || !passengerEmail) {
            router.push(
                `${makeUrl({
                    date: journeyDate,
                    station,
                    toStation: destinationStation,
                    open: "1",
                    seats: validSelected.join(","),
                })}&error=${encodeURIComponent(
                    "Journey date, passenger name, and passenger email are required."
                )}`
            );
            router.refresh();
            return;
        }

        try {
            const res = await createBookingApi({
                trainId: train._id,
                journeyDate,
                seatClassCode: currentClassObj?.code ?? "",
                coachCode: activeCoachCode,
                boardingStation: station,
                destinationStation,
                passengerName,
                passengerEmail,
                seats: validSelected,
            }, userRole);
            const bookingId = res._id;
            router.push(
                `/trains/search?from=${encodeURIComponent(from)}&to=${encodeURIComponent(
                    to
                )}&date=${encodeURIComponent(journeyDate)}&bookingId=${encodeURIComponent(
                    bookingId
                )}&station=${encodeURIComponent(station)}&toStation=${encodeURIComponent(
                    destinationStation
                )}&status=locked`
            );
            router.refresh();
        } catch (error) {
            const message =
                error instanceof Error ? error.message : "Could not lock selected seats.";
            router.push(
                makeUrl({
                    date: journeyDate,
                    station,
                    toStation: destinationStation,
                    open: "1",
                    seats: validSelected.join(","),
                }) + `&error=${encodeURIComponent(message)}`
            );
            router.refresh();
        }
    }

    const seatRows: string[][] = [];
    for (let i = 0; i < coachSeats.length; i += 4) {
        seatRows.push(coachSeats.slice(i, i + 4));
    }

    const defaultStation =
        boardingStation || from || train.origin;
    const defaultDestinationStation =
        alightingStation || to || train.destination;
    const unitFare = currentClassObj
        ? getTrainClassSegmentFare(
              train,
              currentClassObj,
              defaultStation,
              defaultDestinationStation
          )
        : null;
    const totalFare = (unitFare ?? 0) * validSelected.length;
    const stations = [
        train.origin,
        ...(train.stops ?? []).map((stop) => stop.station),
        train.destination,
    ];

    if (!date) {
        return (
            <div className="mt-4 rounded-md border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
                <h3 className="text-sm font-bold text-slate-800">
                    Choose a journey date
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                    Seat availability is date-specific. Select a date before choosing a coach or seats.
                </p>
                <form
                    action="/trains/search"
                    method="GET"
                    className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
                >
                    <input type="hidden" name="from" value={from} />
                    <input type="hidden" name="to" value={to} />
                    <input type="hidden" name="trainId" value={train._id} />
                    <input type="hidden" name="seatClass" value={currentClassObj?.code ?? ""} />
                    <input type="hidden" name="coach" value={activeCoachCode} />
                    <input type="hidden" name="station" value={defaultStation} />
                    <input
                        type="hidden"
                        name="toStation"
                        value={defaultDestinationStation}
                    />
                    <input type="hidden" name="seats" value="" />
                    <input type="hidden" name="open" value="1" />
                    <div className="space-y-1.5">
                        <label
                            htmlFor={`journey-date-${train._id}`}
                            className="text-xs font-semibold text-slate-700"
                        >
                            Journey Date
                        </label>
                        <input
                            id={`journey-date-${train._id}`}
                            name="date"
                            type="date"
                            required
                            className="h-10 rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-700"
                        />
                    </div>
                    <Button
                        type="submit"
                        className="h-10 bg-emerald-800 text-xs font-bold text-white hover:bg-emerald-900"
                    >
                        Show Coaches and Seats
                    </Button>
                </form>
            </div>
        );
    }

    return (
        <div className="mt-4 rounded-md border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                {/* Left: Coach Selector + Legend + Seat Layout */}
                <div className="lg:col-span-7">
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">
                            Select Coach ({currentClassObj?.code})
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                            {coaches.map((c) => (
                                <Link
                                    key={c.code}
                                    href={makeUrl({ coach: c.code, seats: "" })}
                                    className={cn(
                                        "rounded border px-3 py-2 text-xs font-semibold transition",
                                        activeCoachCode === c.code
                                            ? "border-amber-500 bg-amber-50/50 text-slate-900"
                                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                                    )}
                                >
                                {c.code} - {c.availableSeats ?? c.seats.length} available
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* 4 Status Legend Items */}
                    <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px] text-slate-600">
                        <span className="flex items-center gap-1.5">
                            <span className="inline-block h-3.5 w-3.5 rounded-xs border border-slate-400 bg-white" />
                            Available
                        </span>
                        <span className="flex items-center gap-1.5">
                            <span className="inline-block h-3.5 w-3.5 rounded-xs bg-slate-700" />
                            Selected
                        </span>
                        <span className="flex items-center gap-1.5">
                            <span className="inline-block h-3.5 w-3.5 rounded-xs bg-lime-600" />
                            In Progress
                        </span>
                        <span className="flex items-center gap-1.5">
                            <span className="inline-block h-3.5 w-3.5 rounded-xs bg-amber-500" />
                            Booked
                        </span>
                    </div>

                    {/* Seat Grid */}
                    <div className="mt-4 max-w-sm rounded-md border border-slate-200 bg-white p-5">
                        <div className="space-y-3">
                            {seatRows.map((row, rIdx) => (
                                <div
                                    key={rIdx}
                                    className="grid grid-cols-5 items-center gap-2.5"
                                >
                                    {row[0] ? (
                                        <SeatCell
                                            code={row[0]}
                                            status={getSeatStatus(row[0])}
                                            isSelected={validSelected.includes(row[0])}
                                            href={seatToggleHref(row[0])}
                                        />
                                    ) : (
                                        <div />
                                    )}

                                    {row[1] ? (
                                        <SeatCell
                                            code={row[1]}
                                            status={getSeatStatus(row[1])}
                                            isSelected={validSelected.includes(row[1])}
                                            href={seatToggleHref(row[1])}
                                        />
                                    ) : (
                                        <div />
                                    )}

                                    <div />

                                    {row[2] ? (
                                        <SeatCell
                                            code={row[2]}
                                            status={getSeatStatus(row[2])}
                                            isSelected={validSelected.includes(row[2])}
                                            href={seatToggleHref(row[2])}
                                        />
                                    ) : (
                                        <div />
                                    )}

                                    {row[3] ? (
                                        <SeatCell
                                            code={row[3]}
                                            status={getSeatStatus(row[3])}
                                            isSelected={validSelected.includes(row[3])}
                                            href={seatToggleHref(row[3])}
                                        />
                                    ) : (
                                        <div />
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right: Seat Details Summary + Boarding Station + Continue Purchase */}
                <div className="lg:col-span-5">
                    <div className="rounded-md border border-slate-100 bg-white p-4 sm:p-5">
                        <h3 className="text-sm font-bold text-slate-800">Seat Details</h3>

                        <div className="mt-3 overflow-x-auto">
                            <table className="w-full border-collapse text-left text-xs">
                                <thead>
                                    <tr className="border-y border-slate-200 bg-slate-50/70 text-slate-600">
                                        <th className="py-2 px-2 font-semibold">Class</th>
                                        <th className="py-2 px-2 font-semibold">Seats</th>
                                        <th className="py-2 px-2 text-right font-semibold">Fare</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {validSelected.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={3}
                                                className="py-6 text-center text-slate-400"
                                            >
                                                No seat selected yet
                                            </td>
                                        </tr>
                                    ) : (
                                        validSelected.map((seat) => (
                                            <tr key={seat} className="text-slate-700">
                                                <td className="py-2.5 px-2 uppercase">
                                                    {currentClassObj?.code}
                                                </td>
                                                <td className="py-2.5 px-2 font-medium">{seat}</td>
                                                <td className="py-2.5 px-2 text-right">
                                                    {unitFare === null
                                                        ? "Fare not configured"
                                                        : `৳ ${unitFare.toFixed(2)}`}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="mt-3 flex items-center justify-between border-y border-slate-200 py-2.5 text-xs font-bold text-slate-800">
                            <span>Total:</span>
                            <span>
                                {unitFare === null
                                    ? "Fare not configured"
                                    : `৳ ${totalFare.toFixed(2)}`}
                            </span>
                        </div>

                        <form action={handleContinuePurchase} className="mt-4 space-y-4">
                            {!session?.user?.name ? (
                                <div className="space-y-1.5">
                                    <label
                                        htmlFor="passengerName"
                                        className="block text-xs font-bold text-slate-700"
                                    >
                                        Passenger Name
                                    </label>
                                    <input
                                        id="passengerName"
                                        name="passengerName"
                                        required
                                        className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-700 focus:border-emerald-700 focus:outline-none"
                                    />
                                </div>
                            ) : null}
                            {!session?.user?.email ? (
                                <div className="space-y-1.5">
                                    <label
                                        htmlFor="passengerEmail"
                                        className="block text-xs font-bold text-slate-700"
                                    >
                                        Passenger Email
                                    </label>
                                    <input
                                        id="passengerEmail"
                                        name="passengerEmail"
                                        type="email"
                                        required
                                        className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-700 focus:border-emerald-700 focus:outline-none"
                                    />
                                </div>
                            ) : null}
                            <div className="space-y-1.5">
                                <label
                                    htmlFor="station"
                                    className="block text-xs font-bold text-slate-700"
                                >
                                    Boarding Station <span className="text-rose-500">*</span>
                                </label>
                                <select
                                    id="station"
                                    name="station"
                                    defaultValue={defaultStation}
                                    onChange={(event) => {
                                        router.push(
                                            makeUrl({ station: event.target.value })
                                        );
                                        router.refresh();
                                    }}
                                    required
                                    className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-700 focus:border-emerald-700 focus:outline-none"
                                >
                                    {stations.slice(0, -1).map((station) => (
                                        <option key={station} value={station}>
                                            {station}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <label
                                    htmlFor="destinationStation"
                                    className="block text-xs font-bold text-slate-700"
                                >
                                    Destination Station <span className="text-rose-500">*</span>
                                </label>
                                <select
                                    id="destinationStation"
                                    name="destinationStation"
                                    defaultValue={defaultDestinationStation}
                                    onChange={(event) => {
                                        router.push(
                                            makeUrl({ toStation: event.target.value })
                                        );
                                        router.refresh();
                                    }}
                                    required
                                    className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-700 focus:border-emerald-700 focus:outline-none"
                                >
                                    {stations.slice(1).map((station) => (
                                        <option key={station} value={station}>
                                            {station}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <Button
                                type="submit"
                                disabled={validSelected.length === 0 || unitFare === null}
                                className="h-10 w-full rounded-md bg-emerald-800 text-xs font-bold tracking-wider text-white uppercase hover:bg-emerald-900"
                            >
                                CONTINUE PURCHASE
                            </Button>
                        </form>

                        <div className="mt-4 flex justify-end">
                            <Link
                                href={makeUrl({ open: "0", seats: "" })}
                                className="text-xs font-medium text-emerald-700 underline underline-offset-4 hover:text-emerald-800"
                            >
                                Close
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function SeatCell({
    code,
    status,
    isSelected,
    href,
}: {
    code: string;
    status: SeatAvailability["status"] | null;
    isSelected: boolean;
    href: string;
}) {
    if (status === "booked") {
        return (
            <span className="inline-flex h-10 w-full cursor-not-allowed items-center justify-center rounded-md bg-amber-500 text-[11px] font-semibold text-white">
                {code}
            </span>
        );
    }

    if (status === "in_progress") {
        return (
            <span className="inline-flex h-10 w-full cursor-not-allowed items-center justify-center rounded-md bg-lime-600 text-[11px] font-semibold text-white">
                {code}
            </span>
        );
    }

    if (isSelected) {
        return (
            <Link
                href={href}
                className="inline-flex h-10 w-full items-center justify-center rounded-md bg-slate-700 text-[11px] font-semibold text-white transition hover:bg-slate-800"
            >
                {code}
            </Link>
        );
    }

    return (
        <Link
            href={href}
            className="inline-flex h-10 w-full items-center justify-center rounded-md border border-slate-400 bg-white text-[11px] font-medium text-slate-700 transition hover:border-emerald-700 hover:bg-emerald-50"
        >
            {code}
        </Link>
    );
}