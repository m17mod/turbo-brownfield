"use client"

import { SidebarIcon } from "lucide-react"

import { Button } from "@repo/ui/components/button"
import { Separator } from "@repo/ui/components/separator"
import { useSidebar } from "@repo/ui/components/sidebar"

export function SiteHeader() {
    const { toggleSidebar } = useSidebar()

    return (
        <header className="bg-background sticky top-0 z-50 flex w-full items-center border-b">
            <div className="flex h-header-h w-full items-center gap-2 px-4">
                <Button
                    className="h-8 w-8"
                    variant="ghost"
                    size="icon"
                    onClick={toggleSidebar}
                >
                    <SidebarIcon />
                </Button>
                <Separator orientation="vertical" className="mr-2 h-4" />
            </div>
        </header>
    )
}
