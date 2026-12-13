"use client";

import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import DashboardSidebar, {
    type DashboardRole,
} from "@/components/dashboard/DashboardSidebar";
import AdminDashboard from "@/components/dashboard/AdminDashboard";
import ControllerDashboard from "@/components/dashboard/ControllerDashboard";
import PassengerDashboard from "@/components/dashboard/PassengerDashboard";

export default function DashboardPage() {
    const { data: session, isPending } = useSession();

    if (isPending) {
        return (
            <div className="min-h-[calc(100vh-4rem)] bg-muted/30">
                <div className="container mx-auto px-4 py-6 md:px-6">
                    <Card>
                        <CardContent className="p-8 text-sm text-muted-foreground">
                            Loading dashboard...
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    const user = session?.user;

    if (!user) {
        return (
            <div className="min-h-[calc(100vh-4rem)] bg-muted/30">
                <div className="container mx-auto px-4 py-10 md:px-6">
                    <Card className="mx-auto max-w-md">
                        <CardHeader>
                            <CardTitle>Authentication Required</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p className="text-sm text-muted-foreground">
                                Please sign in to access your role-based dashboard.
                            </p>
                            <Link
                                href="/login"
                                className={buttonVariants({
                                    className: "w-full bg-emerald-600 text-white hover:bg-emerald-700",
                                })}
                            >
                                Go to Login
                            </Link>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    const rawRole = user.role;
    const role: DashboardRole =
        rawRole === "admin" || rawRole === "controller" ? rawRole : "passenger";
    const displayName = user.name || user.email;
    const phone = typeof user.phone === "string" ? user.phone : null;

    return (
        <div className="min-h-[calc(100vh-4rem)] bg-muted/30">
            <div className="container mx-auto px-4 py-6 md:px-6">
                <div className="flex flex-col overflow-hidden rounded-2xl border bg-background shadow-xs md:flex-row">
                    <DashboardSidebar
                        name={displayName}
                        email={user.email}
                        role={role}
                    />
                    <main className="min-w-0 flex-1 p-5 sm:p-6 lg:p-8">
                        {role === "admin" && <AdminDashboard name={displayName} />}
                        {role === "controller" && <ControllerDashboard name={displayName} />}
                        {role === "passenger" && (
                            <PassengerDashboard
                                name={displayName}
                                email={user.email}
                                phone={phone}
                            />
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
}