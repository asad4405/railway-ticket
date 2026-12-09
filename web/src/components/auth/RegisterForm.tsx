"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Train,
    User,
    Mail,
    Lock,
    Phone,
    ArrowRight,
    CheckCircle2,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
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

const REGISTER_IMAGE_URL =
    "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1200&q=80";

export default function RegisterForm() {
    const router = useRouter();

    async function registerAction(formData: FormData) {
        const name = String(formData.get("name") ?? "").trim();
        const email = String(formData.get("email") ?? "").trim().toLowerCase();
        const phone = String(formData.get("phone") ?? "").trim();
        const password = String(formData.get("password") ?? "");
        const confirmPassword = String(formData.get("confirmPassword") ?? "");

        if (!name || !email || !password) {
            window.alert("Please fill in all required fields.");
            return;
        }

        if (password !== confirmPassword) {
            window.alert("Password and confirm password do not match.");
            return;
        }

        try {
            const { error } = await authClient.signUp.email({
                name,
                email,
                password,
                phone: phone || undefined,
                callbackURL: "/",
            });

            if (error) {
                window.alert(error.message || "Could not create account. Please try again.");
                return;
            }

            router.replace("/");
        } catch {
            window.alert("Could not create account. Please try again.");
        }
    }

    async function handleGoogleSignUp() {
        try {
            const { error } = await authClient.signIn.social({
                provider: "google",
                callbackURL: "/",
            });

            if (error) {
                window.alert(error.message || "Unable to sign up with Google.");
            }
        } catch {
            window.alert("Unable to sign up with Google. Please try again.");
        }
    }

    return (
        <section className="min-h-screen bg-slate-100 px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
            <div className="mx-auto grid max-w-6xl grid-cols-1 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:grid-cols-12">
                {/* Left Side: Railway Image & Benefits Panel */}
                <div className="relative order-2 flex flex-col justify-between gap-7 bg-linear-to-br from-slate-900 via-emerald-950 to-emerald-900 p-6 text-white sm:p-8 lg:order-1 lg:col-span-6 lg:p-10">
                    <div className="pointer-events-none absolute inset-0 opacity-15">
                        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-emerald-400 blur-3xl" />
                        <div className="absolute -bottom-20 -right-16 h-72 w-72 rounded-full bg-teal-300 blur-3xl" />
                    </div>

                    <div className="relative space-y-5">
                        <div className="relative h-56 w-full overflow-hidden rounded-2xl border border-emerald-400/25 bg-emerald-950/80 shadow-lg sm:h-64 lg:h-72">
                            <Image
                                src={REGISTER_IMAGE_URL}
                                alt="Passenger train journey across scenic tracks"
                                fill
                                sizes="(max-width: 1024px) 100vw, 50vw"
                                className="object-cover"
                                priority
                            />
                        </div>

                        <div className="space-y-2">
                            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                                Travel Smarter Across Every Route
                            </h2>
                            <p className="text-sm leading-relaxed text-emerald-100/85">
                                Create your passenger profile once to speed up seat bookings,
                                save traveler details, and check journey history anytime.
                            </p>
                        </div>
                    </div>

                    <div className="relative space-y-3.5 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xs">
                        <div className="flex items-start gap-3 text-xs text-emerald-100 sm:text-sm">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                            <span>Easy booking across AC, Snigdha & Shovan classes</span>
                        </div>
                        <div className="flex items-start gap-3 text-xs text-emerald-100 sm:text-sm">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                            <span>Instant ticket confirmation & simple verification</span>
                        </div>
                        <div className="flex items-start gap-3 text-xs text-emerald-100 sm:text-sm">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                            <span>Reliable authentication powered by Better Auth</span>
                        </div>
                    </div>
                </div>

                {/* Right Side: Registration Card with Proper Inner Padding */}
                <div className="order-1 flex flex-col justify-center p-5 sm:p-8 lg:order-2 lg:col-span-6 lg:p-10">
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
                                    New Passenger Registration
                                </p>
                            </div>
                        </div>

                        <CardHeader className="space-y-2 p-0 pb-6">
                            <CardTitle className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                Create an account
                            </CardTitle>
                            <CardDescription className="text-sm leading-relaxed text-slate-600">
                                Fill in your details below to register and start booking train
                                tickets online.
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="p-0">
                            {/* Error Alert Banner */}
                            <form action={registerAction} className="space-y-5">
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="register-name"
                                        className="text-xs font-semibold uppercase tracking-wider text-slate-700"
                                    >
                                        Full Name
                                    </Label>
                                    <div className="relative">
                                        <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                        <Input
                                            id="register-name"
                                            name="name"
                                            type="text"
                                            placeholder="Enter your full name"
                                            autoComplete="name"
                                            required
                                            className="h-11 rounded-xl border-slate-200 pl-10 pr-4 text-sm focus-visible:ring-emerald-600"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="register-email"
                                            className="text-xs font-semibold uppercase tracking-wider text-slate-700"
                                        >
                                            Email Address
                                        </Label>
                                        <div className="relative">
                                            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                            <Input
                                                id="register-email"
                                                name="email"
                                                type="email"
                                                placeholder="you@example.com"
                                                autoComplete="email"
                                                required
                                                className="h-11 rounded-xl border-slate-200 pl-10 pr-4 text-sm focus-visible:ring-emerald-600"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="register-phone"
                                            className="text-xs font-semibold uppercase tracking-wider text-slate-700"
                                        >
                                            Mobile Number
                                        </Label>
                                        <div className="relative">
                                            <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                            <Input
                                                id="register-phone"
                                                name="phone"
                                                type="tel"
                                                placeholder="01XXXXXXXXX"
                                                autoComplete="tel"
                                                className="h-11 rounded-xl border-slate-200 pl-10 pr-4 text-sm focus-visible:ring-emerald-600"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="register-password"
                                            className="text-xs font-semibold uppercase tracking-wider text-slate-700"
                                        >
                                            Password
                                        </Label>
                                        <div className="relative">
                                            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                            <Input
                                                id="register-password"
                                                name="password"
                                                type="password"
                                                placeholder="Min. 8 characters"
                                                minLength={8}
                                                autoComplete="new-password"
                                                required
                                                className="h-11 rounded-xl border-slate-200 pl-10 pr-4 text-sm focus-visible:ring-emerald-600"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="register-confirm-password"
                                            className="text-xs font-semibold uppercase tracking-wider text-slate-700"
                                        >
                                            Confirm Password
                                        </Label>
                                        <div className="relative">
                                            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                            <Input
                                                id="register-confirm-password"
                                                name="confirmPassword"
                                                type="password"
                                                placeholder="Re-enter password"
                                                minLength={8}
                                                autoComplete="new-password"
                                                required
                                                className="h-11 rounded-xl border-slate-200 pl-10 pr-4 text-sm focus-visible:ring-emerald-600"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-start gap-2.5 pt-1">
                                    <input
                                        id="terms"
                                        name="terms"
                                        type="checkbox"
                                        required
                                        className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-emerald-600"
                                    />
                                    <Label
                                        htmlFor="terms"
                                        className="cursor-pointer text-xs font-normal leading-relaxed text-slate-600"
                                    >
                                        I agree to the{" "}
                                        <Link
                                            href="/terms"
                                            className="font-semibold text-emerald-700 hover:underline"
                                        >
                                            Terms & Conditions
                                        </Link>{" "}
                                        and{" "}
                                        <Link
                                            href="/privacy"
                                            className="font-semibold text-emerald-700 hover:underline"
                                        >
                                            Privacy Policy
                                        </Link>
                                        .
                                    </Label>
                                </div>

                                <div className="pt-1">
                                    <Button
                                        type="submit"
                                        className="h-11 w-full rounded-xl bg-emerald-600 text-sm font-semibold text-white shadow-md transition-colors hover:bg-emerald-700"
                                    >
                                        Create Account
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </Button>
                                </div>
                            </form>

                            <div className="my-6 flex items-center gap-3">
                                <Separator className="flex-1" />
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                    Or sign up with
                                </span>
                                <Separator className="flex-1" />
                            </div>

                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleGoogleSignUp}
                                className="h-10 w-full rounded-xl border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Continue with Google
                            </Button>
                        </CardContent>

                        <CardFooter className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 p-0 pt-5 text-sm text-slate-600">
                            <span>Already have an account?</span>
                            <Link
                                href="/login"
                                className="font-semibold text-emerald-700 transition-colors hover:text-emerald-800 hover:underline"
                            >
                                Sign in here
                            </Link>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </section>
    );
}