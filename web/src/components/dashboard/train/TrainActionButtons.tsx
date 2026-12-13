"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { deleteTrainApi } from "@/lib/actions/train-api";

export default function TrainActionButtons({ trainId }: { trainId: string }) {
    const router = useRouter();
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    async function handleDelete() {
        setIsDeleting(true);
        try {
            await deleteTrainApi(trainId);
            router.push("/dashboard/trains?status=deleted");
            router.refresh();
        } catch {
            router.push("/dashboard/trains?error=delete_failed");
            router.refresh();
        } finally {
            setIsDeleting(false);
            setDeleteDialogOpen(false);
        }
    }

    return (
        <div className="flex justify-end gap-2">
            <Link
                href={`/dashboard/trains?edit=${trainId}`}
                className={buttonVariants({
                    size: "sm",
                    variant: "outline",
                    className: "gap-1",
                })}
            >
                <Pencil className="h-3.5 w-3.5" />
                Edit
            </Link>

            <Dialog
                open={deleteDialogOpen}
                onOpenChange={setDeleteDialogOpen}
            >
                <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => setDeleteDialogOpen(true)}
                    className="gap-1"
                >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                </Button>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete this train?</DialogTitle>
                        <DialogDescription>
                            This action cannot be undone. Are you sure you want to delete
                            this train?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <DialogClose
                            render={
                                <Button type="button" variant="outline" disabled={isDeleting} />
                            }
                        >
                            Cancel
                        </DialogClose>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={handleDelete}
                            disabled={isDeleting}
                        >
                            {isDeleting ? "Deleting..." : "Delete Train"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}