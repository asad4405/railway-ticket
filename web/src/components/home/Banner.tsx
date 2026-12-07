import Link from "next/link";
import {
    Train,
    MapPin,
    Calendar,
    Armchair,
    Search,
    ShieldCheck,
    Clock,
    TicketCheck,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export default function Banner() {
    return (
        <section className="relative overflow-hidden bg-linear-to-br from-emerald-950 via-emerald-900 to-slate-900 text-white">

            <div className="pointer-events-none absolute inset-0 opacity-10">
                <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-emerald-400 blur-3xl" />
                <div className="absolute bottom-0 left-10 h-72 w-72 rounded-full bg-teal-300 blur-3xl" />
            </div>

            <div className="container relative mx-auto px-4 py-14 md:px-6 md:py-20">
                {/* Top Hero Content */}
                <div className="mx-auto max-w-3xl text-center">
                    <Badge
                        variant="outline"
                        className="mb-4 border-emerald-400/30 bg-emerald-500/15 px-3.5 py-1 text-emerald-200"
                    >
                        <TicketCheck className="mr-1.5 h-3.5 w-3.5" />
                        Fast, Secure & Instant Railway E-Ticketing
                    </Badge>

                    <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl sm:leading-tight">
                        Book Your Train Journey{" "}
                        <span className="text-emerald-400">Across the Country</span> in
                        Minutes
                    </h1>

                    <p className="mt-4 text-base text-slate-300 sm:text-lg">
                        Search live train schedules, choose your preferred coach & seat
                        class, and download your verified e-ticket instantly without standing
                        in line.
                    </p>

                    {/* Trust Highlights */}
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-emerald-100 sm:text-sm">
                        <div className="flex items-center gap-1.5">
                            <ShieldCheck className="h-4 w-4 text-emerald-400" />
                            <span>100% Verified E-Tickets</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <Clock className="h-4 w-4 text-emerald-400" />
                            <span>Real-Time Seat Availability</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <Train className="h-4 w-4 text-emerald-400" />
                            <span>All Intercity & Mail Trains</span>
                        </div>
                    </div>
                </div>

                {/* Static Train Search Card */}
                <Card className="mx-auto mt-10 max-w-5xl border-0 bg-white/95 text-slate-900 shadow-2xl backdrop-blur">
                    <CardContent className="p-5 sm:p-7">
                        <form
                            action="/trains/search"
                            method="GET"
                            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:items-end"
                        >
                            {/* From Station */}
                            <div className="space-y-2 lg:col-span-3">
                                <Label
                                    htmlFor="from"
                                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600"
                                >
                                    <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                                    From Station
                                </Label>
                                <Input
                                    id="from"
                                    name="from"
                                    type="text"
                                    placeholder="e.g. Dhaka"
                                    defaultValue="Dhaka"
                                    className="h-11 border-slate-200 focus-visible:ring-emerald-600"
                                    required
                                />
                            </div>

                            {/* To Station */}
                            <div className="space-y-2 lg:col-span-3">
                                <Label
                                    htmlFor="to"
                                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600"
                                >
                                    <MapPin className="h-3.5 w-3.5 text-rose-500" />
                                    To Station
                                </Label>
                                <Input
                                    id="to"
                                    name="to"
                                    type="text"
                                    placeholder="e.g. Chattogram"
                                    defaultValue="Chattogram"
                                    className="h-11 border-slate-200 focus-visible:ring-emerald-600"
                                    required
                                />
                            </div>

                            {/* Journey Date */}
                            <div className="space-y-2 lg:col-span-2">
                                <Label
                                    htmlFor="date"
                                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600"
                                >
                                    <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                                    Journey Date
                                </Label>
                                <Input
                                    id="date"
                                    name="date"
                                    type="date"
                                    className="h-11 border-slate-200 focus-visible:ring-emerald-600"
                                    required
                                />
                            </div>

                            {/* Seat Class */}
                            <div className="space-y-2 lg:col-span-2">
                                <Label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
                                    <Armchair className="h-3.5 w-3.5 text-emerald-600" />
                                    Choose Class
                                </Label>
                                <Select name="seatClass" defaultValue="S_CHAIR">
                                    <SelectTrigger className="h-11 w-full border-slate-200 focus:ring-emerald-600">
                                        <SelectValue placeholder="Select Class" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="AC_B">AC Berth (AC_B)</SelectItem>
                                        <SelectItem value="AC_S">AC Seat (AC_S)</SelectItem>
                                        <SelectItem value="SNIGDHA">Snigdha</SelectItem>
                                        <SelectItem value="F_BERTH">First Berth (F_BERTH)</SelectItem>
                                        <SelectItem value="S_CHAIR">Shovan Chair (S_CHAIR)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Submit Button */}
                            <div className="lg:col-span-2">
                                <Button
                                    type="submit"
                                    className="h-11 w-full bg-emerald-600 text-sm font-semibold text-white shadow-md hover:bg-emerald-700"
                                >
                                    <Search className="mr-2 h-4 w-4" />
                                    Search Trains
                                </Button>
                            </div>
                        </form>

                        <Separator className="my-4" />

                        {/* Popular Routes Quick Links */}
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-medium text-slate-700">Popular Routes:</span>
                            {[
                                { from: "Dhaka", to: "Chattogram" },
                                { from: "Dhaka", to: "Sylhet" },
                                { from: "Dhaka", to: "Rajshahi" },
                                { from: "Dhaka", to: "Khulna" },
                            ].map((route) => (
                                <Link
                                    key={`${route.from}-${route.to}`}
                                    href={`/trains/search?from=${route.from}&to=${route.to}`}
                                    className={buttonVariants({
                                        variant: "secondary",
                                        size: "sm",
                                        className:
                                            "h-7 rounded-full px-3 text-xs font-normal text-slate-700 hover:bg-emerald-50 hover:text-emerald-700",
                                    })}
                                >
                                    {route.from} → {route.to}
                                </Link>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </section>
    );
}