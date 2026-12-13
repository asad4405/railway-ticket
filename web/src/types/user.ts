export type UserRole = "passenger" | "controller" | "admin";

export interface AppUser {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    phone?: string | null;
    createdAt?: string;
    updatedAt?: string;
}

export interface UpdateUserRolePayload {
    role: UserRole;
}