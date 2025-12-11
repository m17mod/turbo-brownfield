"use client";

import * as React from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useAuth } from "@repo/hooks/auth";

import { Button } from "@repo/ui/components/button";
import { Card, CardContent } from "@repo/ui/components/card";
import { Link } from "@repo/hooks/api/router";
import { Spinner } from "@repo/ui/components/spinner";
import { T } from "@repo/ui/components/t";

export function DashboardBody() {
    const { signOut, whoAmI } = useAuth();

    const { data, isLoading } = useQuery({
        queryKey: ["whoAmI"],
        queryFn: () => whoAmI(),
    });

    const { mutateAsync, isPending } = useMutation({
        mutationFn: () => signOut(),
    });

    return (
        <Card className="w-full max-w-sm">
            <CardContent className="flex flex-col gap-4">
                {isLoading
                    ? <Spinner/>
                    : (
                        <div>
                            <ul className="font-bold">
                                <li><T id="Email" />: <span className="font-medium">{data?.email}</span></li>
                                <li><T id="Full name" />: <span className="font-medium">{data?.name}</span></li>
                                <li><T id="Type" />: <span className="font-medium">{data?.type}</span></li>
                                <li><T id="Status" />: <span className="font-medium">{data?.status}</span></li>
                            </ul>
                        </div>
                    )
                }
                <Button type="button" className="w-full" asChild>
                    <Link href={"/"}>
                        <T id="Go to Home Page" />
                    </Link>
                </Button>
                <Button
                    type="button"
                    className="w-full"
                    onClick={() => mutateAsync()}
                >
                    {isPending && <Spinner />}
                    <T id="Sign out" />
                </Button>
            </CardContent>
        </Card>
    );
}
