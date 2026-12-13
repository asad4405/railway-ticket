import Link from "next/link";
import { Search, Ticket } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

export default function PassengerDashboard({
    name,
    email,
    phone,
}: {
    name: string;
    email: string;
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
                        {phone ? ` (${phone})` : ""}. Review your bookings or find a train.
                    </p>
                </div>

                <Link
                    href="/trains/search"
                    className={buttonVariants({
                        className: "gap-2 bg-emerald-600 text-white hover:bg-emerald-700",
                    })}
                >
                    <Search className="h-4 w-4" />
                    Search Trains
                </Link>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Ticket className="h-5 w-5 text-emerald-600" />
                        Your Bookings
                    </CardTitle>
                    <CardDescription>
                        View your current, pending, and past train bookings.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Link
                        href={`/dashboard/my-bookings?email=${encodeURIComponent(email)}`}
                        className={buttonVariants({ variant: "outline" })}
                    >
                        View my bookings
                    </Link>
                </CardContent>
            </Card>
        </div>
    );
}
