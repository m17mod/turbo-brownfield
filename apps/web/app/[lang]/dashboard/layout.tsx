import { Metadata } from 'next';
import { redirect } from "next/navigation";
import * as storage from "@repo/hooks/api/storage_secure";
import * as jwt from "@repo/hooks/auth/jwt";
import { REFRESH_TOKEN } from "@repo/utils/constants";

export const metadata: Metadata = {
    title: "Dashboard",
    description: "description",
};

export default async function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    const token = await storage.get(REFRESH_TOKEN);
    const isAuthenticated = await jwt.ok(token!);

    if (!isAuthenticated) {
        redirect("/");
    }

    return (
        <>
            {children}
        </>
    );
}
