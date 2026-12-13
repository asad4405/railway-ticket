import Link from "next/link";
import { QrCode, Train, CheckCircle2, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

const assignedTrains = [
    { code: "702", name: "Suborno Express", departure: "04:30 PM", verified: "142 / 180" },
    { code: "722", name: "Mahanagar Provati", departure: "07:45 AM", verified: "44 / 160" },
];

export default function ControllerDashboard({ name }: { name: string }) {
    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Train Controller Panel
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Hello, {name}. Verify passenger PNR tickets and monitor coach check-ins.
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardDescription>Assigned Trains</CardDescription>
                        <Train className="h-4 w-4 text-emerald-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">2</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardDescription>Tickets Verified</CardDescription>
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">186</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardDescription>Next Departure</CardDescription>
                        <Clock className="h-4 w-4 text-emerald-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">04:30 PM</div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Today&apos;s Assigned Duty</CardTitle>
                    <CardDescription>
                        Trains assigned to you for onboard ticket inspection.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Train No</TableHead>
                                <TableHead>Train Name</TableHead>
                                <TableHead>Departure</TableHead>
                                <TableHead className="text-right">Checked-In</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {assignedTrains.map((train) => (
                                <TableRow key={train.code}>
                                    <TableCell className="font-medium">{train.code}</TableCell>
                                    <TableCell>{train.name}</TableCell>
                                    <TableCell>{train.departure}</TableCell>
                                    <TableCell className="text-right">
                                        <Badge variant="secondary">{train.verified}</Badge>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}