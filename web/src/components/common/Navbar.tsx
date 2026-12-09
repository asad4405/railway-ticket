"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Train,
    Menu,
    User,
    PhoneCall,
    LogOut,
    ChevronDown,
    LayoutDashboard,
    CircleUserRound,
} from "lucide-react";
import { authClient, useSession } from "@/lib/auth-client";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";

const navLinks = [
    { name: "Home", href: "/" },
    { name: "Train Schedule", href: "/schedules" },
    { name: "Verify Ticket", href: "/verify-ticket" },
    { name: "Train Information", href: "/trains" },
    { name: "Contact", href: "/contact" },
];

export default function Navbar() {
    const router = useRouter();
    const { data: session, isPending } = useSession();
    const user = session?.user ?? null;
    const userRole = user?.role ?? "passenger";

    async function handleLogout() {
        try {
            const { error } = await authClient.signOut();
            if (error) {
                window.alert(error.message || "Unable to log out. Please try again.");
                return;
            }
            router.replace("/login");
        } catch {
            window.alert("Unable to log out. Please try again.");
        }
    }

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur">
            <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                        <Train className="h-5 w-5" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-lg font-bold leading-none tracking-tight text-slate-900">
                            Rail<span className="text-emerald-600">Sheba</span>
                        </span>
                        <span className="text-xs font-medium text-slate-500">
                            E-Ticketing Portal
                        </span>
                    </div>
                </Link>

                {/* Desktop Navigation */}
                <nav className="hidden items-center gap-7 md:flex">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className="text-sm font-medium text-slate-600 transition-colors hover:text-emerald-600"
                        >
                            {link.name}
                        </Link>
                    ))}
                </nav>

                {/* Desktop Auth / Profile & Logout */}
                <div className="hidden items-center gap-3 md:flex">
                    {isPending ? (
                        <span className="text-sm text-slate-500" aria-label="Loading session">
                            Loading...
                        </span>
                    ) : user ? (
                        <details className="group relative">
                            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-slate-800 hover:bg-emerald-50">
                                <User className="h-4 w-4 text-emerald-600" />
                                <span className="max-w-32 truncate font-medium">
                                    {user.name || user.email}
                                </span>
                                <Badge
                                    variant="secondary"
                                    className="bg-emerald-100 text-[10px] font-semibold capitalize text-emerald-800"
                                >
                                    {userRole}
                                </Badge>
                                <ChevronDown className="h-4 w-4 text-slate-500 transition-transform group-open:rotate-180" />
                            </summary>
                            <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                                <div className="border-b border-slate-100 px-3 py-2">
                                    <p className="truncate text-sm font-semibold text-slate-900">
                                        {user.name || "Passenger"}
                                    </p>
                                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                                </div>
                                <Link
                                    href="/profile"
                                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                                >
                                    <CircleUserRound className="h-4 w-4" />
                                    Profile
                                </Link>
                                <Link
                                    href="/dashboard"
                                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                                >
                                    <LayoutDashboard className="h-4 w-4" />
                                    Dashboard
                                </Link>
                                <Separator className="my-1" />
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-rose-700 hover:bg-rose-50"
                                >
                                    <LogOut className="h-4 w-4" />
                                    Logout
                                </button>
                            </div>
                        </details>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className={buttonVariants({
                                    variant: "ghost",
                                    size: "sm",
                                    className: "text-slate-700",
                                })}
                            >
                                <User className="mr-2 h-4 w-4" />
                                Login
                            </Link>
                            <Link
                                href="/register"
                                className={buttonVariants({
                                    variant: "default",
                                    size: "sm",
                                    className:
                                        "bg-emerald-600 text-white shadow-sm hover:bg-emerald-700",
                                })}
                            >
                                Register
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile Menu */}
                <div className="md:hidden">
                    <Sheet>
                        <SheetTrigger
                            aria-label="Open Menu"
                            className={buttonVariants({ variant: "outline", size: "icon" })}
                        >
                            <Menu className="h-5 w-5" />
                        </SheetTrigger>
                        <SheetContent side="right" className="w-72 sm:w-80">
                            <SheetHeader className="border-b pb-4 text-left">
                                <SheetTitle className="flex items-center gap-2 text-emerald-700">
                                    <Train className="h-5 w-5" />
                                    RailSheba Menu
                                </SheetTitle>
                            </SheetHeader>

                            <div className="mt-6 flex flex-col gap-3">
                                {navLinks.map((link) => (
                                    <Link
                                        key={link.name}
                                        href={link.href}
                                        className="rounded-md px-2 py-2 text-base font-medium text-slate-700 transition-colors hover:bg-emerald-50 hover:text-emerald-700"
                                    >
                                        {link.name}
                                    </Link>
                                ))}

                                <Separator className="my-2" />

                                {isPending ? (
                                    <p className="text-sm text-slate-500" aria-label="Loading session">
                                        Loading account...
                                    </p>
                                ) : user ? (
                                    <details className="group rounded-xl border border-slate-200 bg-slate-50">
                                        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 p-3">
                                            <div className="flex min-w-0 items-center gap-2.5">
                                                <User className="h-4 w-4 shrink-0 text-emerald-600" />
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold text-slate-900">
                                                        {user.name || "Passenger"}
                                                    </p>
                                                    <p className="truncate text-xs text-slate-500">
                                                        {user.email}
                                                    </p>
                                                </div>
                                            </div>
                                            <ChevronDown className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180" />
                                        </summary>
                                        <div className="flex flex-col gap-1 border-t border-slate-200 p-2">
                                            <Link
                                                href="/profile"
                                                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-white hover:text-emerald-700"
                                            >
                                                <CircleUserRound className="h-4 w-4" />
                                                Profile
                                            </Link>
                                            <Link
                                                href="/dashboard"
                                                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-white hover:text-emerald-700"
                                            >
                                                <LayoutDashboard className="h-4 w-4" />
                                                Dashboard
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={handleLogout}
                                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-rose-700 hover:bg-white"
                                            >
                                                <LogOut className="h-4 w-4" />
                                                Logout
                                            </button>
                                        </div>
                                    </details>
                                ) : (
                                    <div className="flex flex-col gap-2.5">
                                        <Link
                                            href="/login"
                                            className={buttonVariants({
                                                variant: "outline",
                                                className: "w-full",
                                            })}
                                        >
                                            Login
                                        </Link>
                                        <Link
                                            href="/register"
                                            className={buttonVariants({
                                                variant: "default",
                                                className:
                                                    "w-full bg-emerald-600 text-white hover:bg-emerald-700",
                                            })}
                                        >
                                            Create Account
                                        </Link>
                                    </div>
                                )}

                                <div className="mt-4 flex items-center gap-2 rounded-lg bg-slate-100 p-3 text-xs text-slate-600">
                                    <PhoneCall className="h-4 w-4 text-emerald-600" />
                                    <span>24/7 Helpline: 16318</span>
                                </div>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    );
}