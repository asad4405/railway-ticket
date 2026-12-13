import Link from "next/link";
import { Ticket, Train, Calendar, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

export default function PassengerDashboard({
    name,
    phone,
}: {
    name: string;
    phone?: string | null;
}) {
    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Passenger Dashboard
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Welcome, {name}
                        {phone ? ` (${phone})` : ""}. Manage your journeys and download e-tickets.
                    </p>
                </div>

                <Link
                    href="/schedules"
                    className={buttonVariants({
                        className: "gap-2 bg-emerald-600 text-white hover:bg-emerald-700",
                    })}
                >
                    <Search className="h-4 w-4" />
                    Search &amp; Book Trains
                </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardDescription>Upcoming Trips</CardDescription>
                        <Calendar className="h-4 w-4 text-emerald-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">0</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardDescription>Total Tickets</CardDescription>
                        <Ticket className="h-4 w-4 text-emerald-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">0</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardDescription>Account Status</CardDescription>
                        <Train className="h-4 w-4 text-emerald-600" />
                    </CardHeader>
                    <CardContent>
                        <Badge className="bg-emerald-600 text-white hover:bg-emerald-600">
                            Verified Passenger
                        </Badge>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Your Booked Tickets</CardTitle>
                    <CardDescription>
                        Active and past railway e-tickets booked from your account.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">
                        You do not have any booked train tickets yet.
                    </p>
                </CardContent>
                <CardFooter>
                    <Link
                        href="/schedules"
                        className={buttonVariants({
                            variant: "outline",
                            className: "border-emerald-600 text-emerald-700 hover:bg-emerald-50",
                        })}
                    >
                        Browse Train Schedules
                    </Link>
                </CardFooter>
            </Card>
        </div>
    );
}