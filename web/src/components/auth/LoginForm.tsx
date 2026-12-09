"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Train,
    Mail,
    Lock,
    ArrowRight,
    ShieldCheck,
    Ticket,
    Clock,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

const LOGIN_IMAGE_URL =
    "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1200&q=80";

export default function LoginForm() {
    const router = useRouter();

    async function loginAction(formData: FormData) {
        const email = String(formData.get("email") ?? "").trim().toLowerCase();
        const password = String(formData.get("password") ?? "");

        if (!email || !password) {
            window.alert("Please enter both your email address and password.");
            return;
        }

        try {
            const { error } = await authClient.signIn.email({
                email,
                password,
                rememberMe: formData.get("rememberMe") === "on",
                callbackURL: "/",
            });

            if (error) {
                window.alert(error.message || "Invalid email or password. Please try again.");
                return;
            }

            router.replace("/");
        } catch {
            window.alert("Unable to sign in right now. Please try again.");
        }
    }

    async function handleGoogleSignIn() {
        try {
            const { error } = await authClient.signIn.social({
                provider: "google",
                callbackURL: "/",
            });

            if (error) {
                window.alert(error.message || "Unable to sign in with Google.");
            }
        } catch {
            window.alert("Unable to sign in with Google. Please try again.");
        }
    }

    return (
        <section className="min-h-screen bg-slate-100 px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
            <div className="mx-auto grid max-w-6xl grid-cols-1 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:grid-cols-12">
                {/* Left Side: Login Card with Proper Inner Padding */}
                <div className="flex flex-col justify-center p-5 sm:p-8 lg:col-span-6 lg:p-10">
                    <Card className="w-full rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
                        {/* Brand Header */}
                        <div className="mb-7 flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                                <Train className="h-5 w-5" />
                            </div>
                            <div className="space-y-0.5">
                                <p className="text-lg font-bold tracking-tight text-slate-900">
                                    Rail<span className="text-emerald-600">Sheba</span>
                                </p>
                                <p className="text-xs font-medium text-slate-500">
                                    Passenger Account Portal
                                </p>
                            </div>
                        </div>

                        <CardHeader className="space-y-2 p-0 pb-6">
                            <CardTitle className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                Welcome back
                            </CardTitle>
                            <CardDescription className="text-sm leading-relaxed text-slate-600">
                                Sign in with your Better Auth account to book seats, manage
                                trips, and access your e-tickets.
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="p-0">
                            <form action={loginAction} className="space-y-5">
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="login-email"
                                        className="text-xs font-semibold uppercase tracking-wider text-slate-700"
                                    >
                                        Email Address
                                    </Label>
                                    <div className="relative">
                                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                        <Input
                                            id="login-email"
                                            name="email"
                                            type="email"
                                            placeholder="passenger@example.com"
                                            autoComplete="email"
                                            required
                                            className="h-11 rounded-xl border-slate-200 pl-10 pr-4 text-sm focus-visible:ring-emerald-600"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center justify-between gap-3">
                                        <Label
                                            htmlFor="login-password"
                                            className="text-xs font-semibold uppercase tracking-wider text-slate-700"
                                        >
                                            Password
                                        </Label>
                                        <Link
                                            href="/forgot-password"
                                            className="text-xs font-semibold text-emerald-700 transition-colors hover:text-emerald-800 hover:underline"
                                        >
                                            Forgot password?
                                        </Link>
                                    </div>
                                    <div className="relative">
                                        <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                        <Input
                                            id="login-password"
                                            name="password"
                                            type="password"
                                            placeholder="Enter your password"
                                            autoComplete="current-password"
                                            required
                                            className="h-11 rounded-xl border-slate-200 pl-10 pr-4 text-sm focus-visible:ring-emerald-600"
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center gap-2.5 pt-1">
                                    <input
                                        id="rememberMe"
                                        name="rememberMe"
                                        type="checkbox"
                                        defaultChecked
                                        className="h-4 w-4 shrink-0 rounded border-slate-300 accent-emerald-600"
                                    />
                                    <Label
                                        htmlFor="rememberMe"
                                        className="cursor-pointer text-xs font-medium text-slate-600 sm:text-sm"
                                    >
                                        Keep me signed in on this device
                                    </Label>
                                </div>

                                <div className="pt-1">
                                    <Button
                                        type="submit"
                                        className="h-11 w-full rounded-xl bg-emerald-600 text-sm font-semibold text-white shadow-md transition-colors hover:bg-emerald-700"
                                    >
                                        Sign In to Account
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </Button>
                                </div>
                            </form>

                            <div className="my-6 flex items-center gap-3">
                                <Separator className="flex-1" />
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                    Or continue with
                                </span>
                                <Separator className="flex-1" />
                            </div>

                            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleGoogleSignIn}
                                    className="h-10 w-full rounded-xl border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                    Continue with Google
                                </Button>
                                <Link
                                    href="/verify-ticket"
                                    className={buttonVariants({
                                        variant: "secondary",
                                        className:
                                            "h-10 w-full rounded-xl bg-slate-100 px-4 text-xs font-semibold text-slate-800 hover:bg-slate-200",
                                    })}
                                >
                                    Verify Ticket
                                </Link>
                            </div>
                        </CardContent>

                        <CardFooter className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 p-0 pt-5 text-sm text-slate-600">
                            <span>New to RailSheba?</span>
                            <Link
                                href="/register"
                                className="font-semibold text-emerald-700 transition-colors hover:text-emerald-800 hover:underline"
                            >
                                Create an account
                            </Link>
                        </CardFooter>
                    </Card>
                </div>

                {/* Right Side: Railway Image & Info Panel */}
                <div className="relative flex flex-col justify-between gap-7 bg-linear-to-br from-emerald-950 via-emerald-900 to-slate-900 p-6 text-white sm:p-8 lg:col-span-6 lg:p-10">
                    <div className="pointer-events-none absolute inset-0 opacity-15">
                        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-400 blur-3xl" />
                        <div className="absolute -bottom-20 -left-16 h-72 w-72 rounded-full bg-teal-300 blur-3xl" />
                    </div>

                    <div className="relative space-y-5">
                        <div className="relative h-56 w-full overflow-hidden rounded-2xl border border-emerald-400/25 bg-emerald-950/80 shadow-lg sm:h-64 lg:h-72">
                            <Image
                                src={LOGIN_IMAGE_URL}
                                alt="Train moving along railway tracks"
                                fill
                                sizes="(max-width: 1024px) 100vw, 50vw"
                                className="object-cover"
                                priority
                            />
                        </div>

                        <div className="space-y-2">
                            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                                Smooth Train Travel Starts Here
                            </h2>
                            <p className="text-sm leading-relaxed text-emerald-100/85">
                                Check real-time train schedules, pick your seat class, and keep
                                every digital ticket ready right from your passenger dashboard.
                            </p>
                        </div>
                    </div>

                    <div className="relative grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xs">
                            <Ticket className="mb-2 h-4 w-4 text-emerald-400" />
                            <p className="text-xs font-semibold text-white">Instant E-Ticket</p>
                            <p className="mt-1 text-[11px] text-slate-300">
                                Quick digital copy
                            </p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xs">
                            <Clock className="mb-2 h-4 w-4 text-emerald-400" />
                            <p className="text-xs font-semibold text-white">Live Timings</p>
                            <p className="mt-1 text-[11px] text-slate-300">
                                Updated route info
                            </p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xs">
                            <ShieldCheck className="mb-2 h-4 w-4 text-emerald-400" />
                            <p className="text-xs font-semibold text-white">Better Auth</p>
                            <p className="mt-1 text-[11px] text-slate-300">
                                Safe session flow
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}