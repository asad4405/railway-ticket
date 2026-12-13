"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    LayoutDashboard,
    Train,
    Ticket,
    Users,
    CalendarClock,
    QrCode,
    UserCheck,
    LogOut,
    ShieldCheck,
    PanelLeft,
} from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/user";

const roleMenus: Record<
    UserRole,
    { name: string; href: string; icon: React.ComponentType<{ className?: string }> }[]
> = {
    admin: [
        { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
        { name: "Manage Trains", href: "/dashboard/trains", icon: Train },
        { name: "Schedules & Routes", href: "/dashboard/schedules", icon: CalendarClock },
        { name: "All Bookings", href: "/dashboard/bookings", icon: Ticket },
        { name: "Users & Roles", href: "/dashboard/users", icon: Users },
    ],
    controller: [
        { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
        { name: "Verify PNR Ticket", href: "/dashboard/verify", icon: QrCode },
        { name: "Assigned Trains", href: "/dashboard/assigned-trains", icon: Train },
        { name: "Passenger Check-In", href: "/dashboard/check-in", icon: UserCheck },
    ],
    passenger: [
        { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
        { name: "Book Ticket", href: "/schedules", icon: Train },
        { name: "My Bookings", href: "/dashboard/my-bookings", icon: Ticket },
        { name: "Profile Settings", href: "/profile", icon: ShieldCheck },
    ],
};

function SidebarBody({
    name,
    email,
    role,
    pathname,
    onLogout,
}: {
    name: string;
    email: string;
    role: UserRole;
    pathname: string;
    onLogout: () => void;
}) {
    const links = roleMenus[role] ?? roleMenus.passenger;
    const initials = (name || email || "U").slice(0, 2).toUpperCase();

    return (
        <div className="flex h-full flex-col justify-between">
            <div className="space-y-5">
                <div className="flex items-center gap-3 rounded-xl border bg-muted/40 p-3">
                    <Avatar className="h-10 w-10 border">
                        <AvatarFallback className="bg-emerald-600 text-xs font-semibold text-white">
                            {initials}
                        </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                            <p className="truncate text-sm font-semibold">{name}</p>
                            <Badge className="bg-emerald-600 text-[10px] capitalize text-white hover:bg-emerald-600">
                                {role}
                            </Badge>
                        </div>
                        {email ? (
                            <p className="truncate text-xs text-muted-foreground">{email}</p>
                        ) : null}
                    </div>
                </div>

                <Separator />

                <nav className="space-y-1">
                    {links.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;

                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={cn(
                                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                                    isActive
                                        ? "bg-emerald-600 text-white shadow-xs"
                                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                )}
                            >
                                <Icon className="h-4 w-4 shrink-0" />
                                <span>{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="space-y-3 pt-6">
                <Separator />
                <Button
                    type="button"
                    variant="destructive"
                    onClick={onLogout}
                    className="w-full gap-2"
                >
                    <LogOut className="h-4 w-4" />
                    Logout
                </Button>
            </div>
        </div>
    );
}

export default function DashboardSidebar({
    name: propName,
    email: propEmail,
    role: propRole,
}: {
    name?: string;
    email?: string;
    role?: UserRole;
}) {
    const pathname = usePathname();
    const router = useRouter();
    const { data: session } = useSession();

    const user = session?.user;
    const rawRole = user?.role ?? propRole;
    const role: UserRole =
        rawRole === "admin" || rawRole === "controller" ? rawRole : "passenger";
    const name = user?.name || user?.email || propName || "User";
    const email = user?.email || propEmail || "";

    async function handleLogout() {
        await signOut();
        router.push("/login");
        router.refresh();
    }

    return (
        <>
            <div className="flex items-center justify-between border-b bg-background px-4 py-3 md:hidden">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">Menu</span>
                    <Badge variant="secondary" className="capitalize">
                        {role}
                    </Badge>
                </div>

                <Sheet>
                    <SheetTrigger
                        aria-label="Open Dashboard Menu"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-md border bg-background hover:bg-muted"
                    >
                        <PanelLeft className="h-4 w-4" />
                    </SheetTrigger>
                    <SheetContent side="left" className="w-72 p-4">
                        <SheetHeader className="pb-4 text-left">
                            <SheetTitle className="flex items-center gap-2 text-emerald-700">
                                <Train className="h-5 w-5" />
                                RailSheba Panel
                            </SheetTitle>
                        </SheetHeader>
                        <SidebarBody
                            name={name}
                            email={email}
                            role={role}
                            pathname={pathname}
                            onLogout={handleLogout}
                        />
                    </SheetContent>
                </Sheet>
            </div>

            <aside className="hidden w-64 shrink-0 border-r bg-background p-4 md:sticky md:top-20 md:block md:h-[calc(100vh-6rem)] md:overflow-y-auto">
                <SidebarBody
                    name={name}
                    email={email}
                    role={role}
                    pathname={pathname}
                    onLogout={handleLogout}
                />
            </aside>
        </>
    );
}