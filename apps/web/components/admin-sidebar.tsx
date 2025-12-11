"use client";

import * as React from "react"

import { usePathname } from "next/navigation";
import { useT } from "@repo/hooks/i18n"
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@repo/ui/components/sidebar";
import {Link} from "@repo/hooks/api/router";

const data = {
    navMain: [
        {
            title: "Getting Started",
            url: "#",
            items: [
                {
                    title: "Accounts",
                    url: "/admin/accounts",
                },
            ],
        },
    ],
}

export function AdminSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    const pathname = usePathname();
    const { i18n: { isRTL } } = useT();

    return (
        <Sidebar
            className="top-header-h h-[calc(100svh-var(--header-h))]!"
            side={isRTL ? "right" : "left"}
            {...props}
        >
            <SidebarContent>
                {/* We create a SidebarGroup for each parent. */}
                {data.navMain.map((item, index) => (
                    <SidebarGroup key={index}>
                        <SidebarGroupLabel>{item.title}</SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {item.items.map((item, i) => (
                                    <SidebarMenuItem key={i}>
                                        <SidebarMenuButton asChild isActive={pathname.startsWith(item.url)}>
                                            <Link href={item.url}>{item.title}</Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                ))}
            </SidebarContent>
            {/*<SidebarRail />*/}
        </Sidebar>
    )
}
