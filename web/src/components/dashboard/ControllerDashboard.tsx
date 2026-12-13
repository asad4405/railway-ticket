import Link from "next/link";
import { QrCode } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

export default function ControllerDashboard({ name }: { name: string }) {
    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Train Controller Panel
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Hello, {name}. Verify PNRs and inspect live booking status.
                    </p>
                </div>

                <Link
                    href="/dashboard/verify"
                    className={buttonVariants({
                        className: "gap-2 bg-emerald-600 text-white hover:bg-emerald-700",
                    })}
                >
                    <QrCode className="h-4 w-4" />
                    Verify PNR Ticket
                </Link>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Ticket Verification</CardTitle>
                    <CardDescription>
                        Check a passenger&apos;s PNR against current booking records.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Link
                        href="/dashboard/verify"
                        className={buttonVariants({ variant: "outline" })}
                    >
                        Open PNR verification
                    </Link>
                </CardContent>
            </Card>
        </div>
    );
}
