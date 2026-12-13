import Link from "next/link";
import { ClipboardList, Plus, Train } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

export default function AdminDashboard({ name }: { name: string }) {
    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
                    <p className="text-sm text-muted-foreground">
                        Welcome back, {name}. Manage train inventory and review live bookings.
                    </p>
                </div>

                <Link
                    href="/dashboard/trains"
                    className={buttonVariants({
                        className: "gap-2 bg-emerald-600 text-white hover:bg-emerald-700",
                    })}
                >
                    <Plus className="h-4 w-4" />
                    Manage Trains
                </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <Link href="/dashboard/trains" className="block">
                    <Card className="h-full transition-colors hover:border-emerald-600">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Train className="h-5 w-5 text-emerald-600" />
                                Train Inventory
                            </CardTitle>
                            <CardDescription>
                                Create, edit, and remove trains, classes, coaches, and seat definitions.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="text-sm font-medium text-emerald-700">
                            Open train management
                        </CardContent>
                    </Card>
                </Link>

                <Link href="/dashboard/bookings?role=admin" className="block">
                    <Card className="h-full transition-colors hover:border-emerald-600">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <ClipboardList className="h-5 w-5 text-emerald-600" />
                                Booking Overview
                            </CardTitle>
                            <CardDescription>
                                Review current and past passenger booking records from the API.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="text-sm font-medium text-emerald-700">
                            View bookings
                        </CardContent>
                    </Card>
                </Link>
            </div>
        </div>
    );
}
