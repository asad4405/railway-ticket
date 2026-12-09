import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.MONGODB_URL as string);
const db = client.db("railway");

export const auth = betterAuth({
    baseURL: process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    database: mongodbAdapter(db, {
        client,
    }),
    user: {
        additionalFields: {
            role: {
                type: ["passenger", "controller", "admin"],
                required: false,
                defaultValue: "passenger",
                input: false,
            },
            phone: {
                type: "string",
                required: false,
                input: true,
            },
        },
    },
    emailAndPassword: {
        enabled: true,
    },
});