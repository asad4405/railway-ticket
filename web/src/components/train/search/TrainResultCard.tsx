import Link from "next/link";
import { Users, Signpost } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
    getDynamicTrainClasses,
    getTrainClassSegmentFare,
} from "@/lib/actions/train-classes";
import { cn } from "@/lib/utils";
import type { TrainItem } from "@/types/train";

export default function TrainResultCard({
    train,
    from,
    to,
    date,
    selectedClass,
    isExpanded,
}: {
    train: TrainItem;
    from: string;
    to: string;
    date: string;
    selectedClass: string;
    isExpanded: boolean;
}) {
    const classCards = getDynamicTrainClasses(train);
    const activeClass =
        classCards.find((c) => c.code === selectedClass.toUpperCase())?.code ||
        classCards[0]?.code ||
        "";

    function buildUrl(extra: Record<string, string>) {
        const params = new URLSearchParams();
        if (from) params.set("from", from);
        if (to) params.set("to", to);
        if (date) params.set("date", date);
        params.set("trainId", train._id);
        const seatClass = extra.seatClass ?? activeClass;
        if (seatClass) {
            params.set("seatClass", seatClass);
            const selectedClass = classCards.find((item) => item.code === seatClass);
            const coach = extra.coach ?? selectedClass?.coaches[0]?.code;
            if (coach) params.set("coach", coach);
        }
        params.set("seats", extra.seats ?? "");
        if (extra.open === "1") params.set("open", "1");
        return `/trains/search?${params.toString()}`;
    }

    const displayDate = date
        ? new Date(`${date}T00:00:00.000Z`).toLocaleDateString(undefined, {
              day: "2-digit",
              month: "short",
          })
        : "";
    const duration =
        train.durationMinutes === null || train.durationMinutes === undefined
            ? "Duration unavailable"
            : `${Math.floor(train.durationMinutes / 60)}h ${String(
                  train.durationMinutes % 60
              ).padStart(2, "0")}m`;
    const displayedOrigin = train.searchOrigin ?? train.origin;
    const displayedDestination = train.searchDestination ?? train.destination;
    const displayedDeparture = train.searchDepartureTime ?? train.departureTime;
    const displayedArrival = train.searchArrivalTime ?? train.arrivalTime;

    return (
        <div className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-xs">
            {/* Header */}
            <div className="flex items-start justify-between px-4 pt-4 pb-2 sm:px-6">
                <div>
                    <h2 className="text-lg font-extrabold tracking-wide text-amber-600 sm:text-xl">
                        {train.name.toUpperCase()} ({train.number})
                    </h2>
                    <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                        <Users className="h-3.5 w-3.5" />
                        <span>
                            {train.activeUserCount ?? 0} active passenger(s) with reservations
                        </span>
                    </p>
                </div>

                <Link
                    href={
                        isExpanded
                            ? buildUrl({ open: "0", seatClass: activeClass })
                            : buildUrl({ open: "1", seatClass: activeClass })
                    }
                    aria-label="Toggle train details"
                    className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                    <span className="text-xs font-semibold">
                        {isExpanded ? "▲" : "▼"}
                    </span>
                </Link>
            </div>

            {/* Route & Time Timeline */}
            <div className="grid grid-cols-1 items-center gap-4 border-y border-slate-100 px-4 py-4 sm:px-6 md:grid-cols-12">
                <div className="md:col-span-3">
                    <p className="text-sm font-bold text-slate-800 sm:text-base">
                        {displayDate ? `${displayDate}, ` : ""}
                        {displayedDeparture}
                    </p>
                    <p className="text-xs text-slate-500">{displayedOrigin}</p>
                </div>

                <div className="flex flex-col items-center justify-center md:col-span-5">
                    <div className="flex w-full items-center gap-2">
                        <div className="h-px flex-1 bg-slate-200" />
                        <div className="h-3 w-3 rounded-xs border border-slate-300 bg-white" />
                        <div className="h-px flex-1 bg-slate-200" />
                    </div>
                    <span className="mt-1.5 text-xs text-slate-400">{duration}</span>
                </div>

                <div className="md:col-span-2 md:text-right">
                    <p className="text-sm font-bold text-slate-800 sm:text-base">
                        {displayDate ? `${displayDate}, ` : ""}
                        {displayedArrival}
                    </p>
                    <p className="text-xs text-slate-500">{displayedDestination}</p>
                </div>

                {train.stops?.length ? (
                    <details className="border-b border-slate-100 px-4 py-3 text-xs sm:px-6">
                        <summary className="cursor-pointer font-semibold text-emerald-700">
                            Full route schedule ({train.stops.length} intermediate stops)
                        </summary>
                        <ol className="mt-3 space-y-2 border-l border-slate-200 pl-4">
                            <li>
                                <span className="font-semibold">{train.origin}</span>
                                <span className="ml-2 text-slate-500">
                                    Departure {train.departureTime}
                                </span>
                            </li>
                            {train.stops.map((stop, index) => (
                                <li key={`${stop.station}-${index}`}>
                                    <span className="font-semibold">{stop.station}</span>
                                    <span className="ml-2 text-slate-500">
                                        Arrival {stop.arrivalTime} · Departure {stop.departureTime}
                                    </span>
                                </li>
                            ))}
                            <li>
                                <span className="font-semibold">{train.destination}</span>
                                <span className="ml-2 text-slate-500">
                                    Arrival {train.arrivalTime}
                                </span>
                            </li>
                        </ol>
                    </details>
                ) : null}

                <div className="flex justify-start border-t border-slate-100 pt-3 md:col-span-2 md:justify-end md:border-t-0 md:border-l md:pt-0 md:pl-4">
                    <Link
                        href={buildUrl({ open: "1", seatClass: activeClass })}
                        className="inline-flex flex-col items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                    >
                        <Signpost className="h-5 w-5 text-amber-600" />
                        <span>Train Details</span>
                    </Link>
                </div>
            </div>

            {/* Dynamic Seat Class Cards */}
            <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
                {classCards.map((cls) => {
                    const isSelected = isExpanded && activeClass === cls.code;
                    const availableSeats = cls.availableSeats ?? 0;
                    const segmentFare = getTrainClassSegmentFare(
                        train,
                        cls,
                        train.searchOrigin ?? from ?? train.origin,
                        train.searchDestination ?? to ?? train.destination
                    );
                    const hasTickets =
                        Boolean(date) && availableSeats > 0 && segmentFare !== null;

                    return (
                        <div
                            key={cls.code}
                            className={cn(
                                "flex min-h-44 flex-col justify-between rounded-md border transition",
                                isSelected
                                    ? "border-emerald-700 ring-1 ring-emerald-700"
                                    : "border-slate-200"
                            )}
                        >
                            <div className="bg-slate-50/70 p-3.5">
                                <Link
                                    href={buildUrl({ open: "1", seatClass: cls.code })}
                                    className="block text-sm font-extrabold text-slate-800 hover:text-emerald-700"
                                >
                                    {cls.code}
                                </Link>
                                <p className="mt-1.5 text-lg font-extrabold text-slate-900">
                                    {segmentFare === null
                                        ? "Fare not configured"
                                        : `৳${segmentFare}`}
                                </p>
                                <p className="text-[11px] font-medium text-slate-500">
                                    {segmentFare === null ? "Contact admin to configure" : "Fare per seat"}
                                </p>
                            </div>

                            <div
                                className={cn(
                                    "flex flex-1 flex-col justify-between p-3.5",
                                    hasTickets ? "bg-emerald-50/60" : "bg-rose-50/50"
                                )}
                            >
                                <div>
                                    <p className="text-[11px] leading-tight text-slate-600">
                                            {date ? (
                                                <>
                                                    Available Tickets
                                                    <br />
                                                    (Counter + Online)
                                                </>
                                            ) : (
                                                "Select a date to see availability"
                                            )}
                                    </p>
                                    <p
                                        className={cn(
                                            "mt-1.5 text-base font-extrabold",
                                            hasTickets ? "text-emerald-700" : "text-rose-500"
                                        )}
                                    >
                                        {date ? availableSeats : "—"}
                                    </p>
                                </div>

                                {hasTickets ? (
                                    <Link
                                        href={buildUrl({ open: "1", seatClass: cls.code })}
                                        className={buttonVariants({
                                            size: "sm",
                                            className:
                                                "mt-3 w-full rounded-sm bg-emerald-800 text-[11px] font-bold tracking-wider text-white uppercase hover:bg-emerald-900",
                                        })}
                                    >
                                        BOOK NOW
                                    </Link>
                                ) : null}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}