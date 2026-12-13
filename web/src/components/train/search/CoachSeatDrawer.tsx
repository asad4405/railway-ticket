"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { createBookingApi } from "@/lib/actions/booking-api";
import { getDynamicTrainClasses } from "@/lib/actions/train-classes";
import { cn } from "@/lib/utils";
import type { TrainItem } from "@/types/train";

export default function CoachSeatDrawer({
    train,
    bookedSeats,
    selectedSeats,
    selectedClass,
    selectedCoach,
    boardingStation,
    from,
    to,
    date,
}: {
    train: TrainItem;
    bookedSeats: string[];
    selectedSeats: string[];
    selectedClass: string;
    selectedCoach: string;
    boardingStation: string;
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

    const normalizedBooked = new Set(
        bookedSeats.map((s) => s.trim().toUpperCase())
    );

    const validSelected = selectedSeats.filter(
        (s) => coachSeats.includes(s) && !normalizedBooked.has(s)
    );

    const unitFare = Number(
        currentClassObj?.fareAmount ?? train.fare?.amountMinor ?? 0
    );
    const totalFare = unitFare * validSelected.length;

    function makeUrl(overrides: Record<string, string | undefined>) {
        const params = new URLSearchParams();
        if (from) params.set("from", from);
        if (to) params.set("to", to);
        if (date) params.set("date", date);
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

        const station = String(formData.get("station") ?? boardingStation).trim();
        const passengerName =
            session?.user?.name?.trim() ||
            session?.user?.email?.split("@")[0] ||
            "Passenger";
        const passengerEmail =
            session?.user?.email?.trim() || "passenger@railsheba.com";

        try {
            const res = await createBookingApi({
                trainId: train._id,
                passengerName,
                passengerEmail,
                seats: validSelected,
            });
            const bookingId = res?.data?._id ?? "";
            router.push(
                `/trains/search?from=${encodeURIComponent(from)}&to=${encodeURIComponent(
                    to
                )}&date=${encodeURIComponent(date)}&bookingId=${encodeURIComponent(
                    bookingId
                )}&station=${encodeURIComponent(station)}&status=locked`
            );
            router.refresh();
        } catch {
            router.push(
                `/trains/search?from=${encodeURIComponent(from)}&to=${encodeURIComponent(
                    to
                )}&trainId=${train._id}&open=1&error=lock_failed`
            );
            router.refresh();
        }
    }

    const seatRows: string[][] = [];
    for (let i = 0; i < coachSeats.length; i += 4) {
        seatRows.push(coachSeats.slice(i, i + 4));
    }

    const defaultStation =
        boardingStation ||
        `${train.origin} (${train.departureTime}) ${date || "23 Dec 2026"}`;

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
                                    {c.code} - {c.seats.length} Seat(s)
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
                                            isBooked={normalizedBooked.has(row[0])}
                                            isSelected={validSelected.includes(row[0])}
                                            href={seatToggleHref(row[0])}
                                        />
                                    ) : (
                                        <div />
                                    )}

                                    {row[1] ? (
                                        <SeatCell
                                            code={row[1]}
                                            isBooked={normalizedBooked.has(row[1])}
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
                                            isBooked={normalizedBooked.has(row[2])}
                                            isSelected={validSelected.includes(row[2])}
                                            href={seatToggleHref(row[2])}
                                        />
                                    ) : (
                                        <div />
                                    )}

                                    {row[3] ? (
                                        <SeatCell
                                            code={row[3]}
                                            isBooked={normalizedBooked.has(row[3])}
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
                                                    ৳ {unitFare.toFixed(2)}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="mt-3 flex items-center justify-between border-y border-slate-200 py-2.5 text-xs font-bold text-slate-800">
                            <span>Total:</span>
                            <span>৳ {totalFare}</span>
                        </div>

                        <p className="mt-3 text-[11px] text-slate-400">
                            ⓘ Child seat fare will be adjusted in the next page
                        </p>

                        <form action={handleContinuePurchase} className="mt-4 space-y-4">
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
                                    className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-700 focus:border-emerald-700 focus:outline-none"
                                >
                                    <option value={defaultStation}>{defaultStation}</option>
                                    <option value={`${train.origin} (${train.departureTime})`}>
                                        {train.origin} ({train.departureTime})
                                    </option>
                                </select>
                            </div>

                            <Button
                                type="submit"
                                disabled={validSelected.length === 0}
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
    isBooked,
    isSelected,
    href,
}: {
    code: string;
    isBooked: boolean;
    isSelected: boolean;
    href: string;
}) {
    if (isBooked) {
        return (
            <span className="inline-flex h-10 w-full cursor-not-allowed items-center justify-center rounded-md bg-amber-500 text-[11px] font-semibold text-white">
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