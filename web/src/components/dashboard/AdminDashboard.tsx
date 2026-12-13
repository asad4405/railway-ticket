import Link from "next/link";
import { Train, Ticket, Users, Banknote, Plus } from "lucide-react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const stats = [
    { label: "Total Trains", value: "24", note: "+2 active routes", icon: Train },
    { label: "Tickets Sold Today", value: "1,420", note: "84% seat occupancy", icon: Ticket },
    { label: "Registered Users", value: "8,950", note: "Active accounts", icon: Users },
    { label: "Daily Revenue", value: "৳ 6,84,500", note: "SSLCommerz verified", icon: Banknote },
];

const recentTrains = [
    { code: "701", name: "Suborno Express", route: "Chattogram → Dhaka", status: "On Time" },
    { code: "705", name: "Ekota Express", route: "Dhaka → Panchagarh", status: "On Time" },
    { code: "757", name: "Drutojan Express", route: "Dhaka → Dinajpur", status: "Delayed" },
];

export default function AdminDashboard({ name }: { name: string }) {
    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
                    <p className="text-sm text-muted-foreground">
                        Welcome back, {name}. Manage trains, schedules, fares, and user roles.
                    </p>
                </div>

                <Link
                    href="/dashboard/trains"
                    className={buttonVariants({
                        className: "gap-2 bg-emerald-600 text-white hover:bg-emerald-700",
                    })}
                >
                    <Plus className="h-4 w-4" />
                    Add New Train
                </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((item) => {
                    const Icon = item.icon;
                    return (
                        <Card key={item.label}>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardDescription className="font-medium">
                                    {item.label}
                                </CardDescription>
                                <Icon className="h-4 w-4 text-emerald-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{item.value}</div>
                                <p className="mt-1 text-xs text-muted-foreground">{item.note}</p>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            <Tabs defaultValue="trains" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="trains">Active Trains</TabsTrigger>
                    <TabsTrigger value="bookings">Recent Bookings</TabsTrigger>
                </TabsList>

                <TabsContent value="trains">
                    <Card>
                        <CardHeader>
                            <CardTitle>Intercity Train Fleet</CardTitle>
                            <CardDescription>
                                Live operational status of scheduled intercity trains.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Train No</TableHead>
                                        <TableHead>Train Name</TableHead>
                                        <TableHead>Route</TableHead>
                                        <TableHead className="text-right">Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {recentTrains.map((train) => (
                                        <TableRow key={train.code}>
                                            <TableCell className="font-medium">{train.code}</TableCell>
                                            <TableCell>{train.name}</TableCell>
                                            <TableCell>{train.route}</TableCell>
                                            <TableCell className="text-right">
                                                <Badge
                                                    variant={train.status === "On Time" ? "default" : "destructive"}
                                                    className={
                                                        train.status === "On Time"
                                                            ? "bg-emerald-600 hover:bg-emerald-600"
                                                            : ""
                                                    }
                                                >
                                                    {train.status}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="bookings">
                    <Card>
                        <CardHeader>
                            <CardTitle>Recent Ticket Bookings</CardTitle>
                            <CardDescription>
                                Latest passenger e-ticket transactions will appear here.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="text-sm text-muted-foreground">
                            Booking records will appear here once connected.
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}