import { Metadata } from 'next';
import { notFound } from "next/navigation";
import { SidebarInset, SidebarProvider } from "@repo/ui/components/sidebar";
import { AdminSidebar } from "@/components/admin-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import * as storage from "@repo/hooks/api/storage_secure";
import * as jwt from "@repo/hooks/auth/jwt";
import { REFRESH_TOKEN } from "@repo/utils/constants";

export const metadata: Metadata = {
    title: "Admin",
    description: "Dashboard",
};

export default async function AdminLayout({
    children,
    modal
}: Readonly<{
    children: React.ReactNode;
    modal: React.ReactNode;
}>) {
    const token = await storage.get(REFRESH_TOKEN);

    if (!token) {
        notFound();
    }

    const { roles } = await jwt.decode(token!);

    if (!roles.includes("admin")) {
        notFound();
    }

    return (
        <SidebarProvider className="flex flex-col">
            <SiteHeader />
            <div className="flex flex-1">
                <AdminSidebar />
                <div className="flex flex-1 flex-col">
                    <SidebarInset className="@container">
                        {children}
                        {modal}
                    </SidebarInset>
                    <SiteFooter />
                </div>
            </div>
        </SidebarProvider>
    );
}
