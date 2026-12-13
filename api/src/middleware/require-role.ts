import type { RequestHandler } from "express";

type UserRole = "admin" | "controller" | "passenger";

export function requireRole(...allowedRoles: UserRole[]): RequestHandler {
    return (req, res, next) => {
        const role = req.get("x-user-role")?.trim().toLowerCase();

        if (!role || !allowedRoles.some((allowedRole) => allowedRole === role)) {
            res.status(403).json({
                success: false,
                message: "You do not have permission to perform this action",
            });
            return;
        }

        next();
    };
}
