import React, { Suspense, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@repo/ui/components/button";
import { Drawer as DrawerComponent, DrawerClose } from "@repo/ui/components/drawer";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@repo/ui/components/empty";
import { Spinner } from "@repo/ui/components/spinner";
import { CloudCheck } from "lucide-react";

export function Drawer({ children }: React.PropsWithChildren) {
    const router = useRouter();
    const [open, setOpen] = useState(true);

    return (
        <DrawerComponent
            direction="right"
            handleOnly={true}
            open={open}
            onOpenChange={(open) => setOpen(open)}
            onAnimationEnd={(open) => !open && router.back()}
        >
            {children}
        </DrawerComponent>
    );
}

export function DrawerSuspense({ children }: React.PropsWithChildren) {
    const router = useRouter();
    const [open, setOpen] = useState<boolean>(true);

    return (
        <DrawerComponent
            direction="right"
            handleOnly={true}
            open={open}
            onOpenChange={(open) => setOpen(open)}
            onAnimationEnd={(open) => !open && router.back()}
        >
            <Suspense fallback={
                <div className="fixed inset-0 flex items-center justify-center">
                    <Spinner className="size-8" />
                </div>
            }>
                {children}
            </Suspense>
        </DrawerComponent>
    );
}

export function DrawerEmptyComplete() {
    return (
            <Empty>
                <EmptyHeader>
                    <EmptyMedia variant="icon">
                        <CloudCheck />
                    </EmptyMedia>
                    <EmptyTitle>Successful</EmptyTitle>
                    <EmptyDescription>Your submission has been sent.</EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                    <DrawerClose asChild>
                        <Button variant="outline" size="sm">Cancel</Button>
                    </DrawerClose>
                </EmptyContent>
            </Empty>
    );
}
