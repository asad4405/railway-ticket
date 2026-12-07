import Link from "next/link";
import { Train, Menu, User, PhoneCall } from "lucide-react";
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

                {/* Desktop Action Links */}
                <div className="hidden items-center gap-3 md:flex">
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