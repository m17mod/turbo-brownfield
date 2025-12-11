"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useMutation, useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormProvider, useForm } from "react-hook-form";
import { updateAccount } from "@repo/ui/actions/accounts";
import { accountSchema, type AccountSchema } from "@repo/ui/schema/accounts";

import { AccountForm } from "@repo/ui/screens/accounts/account-form";
import { Button } from "@repo/ui/components/button";
import { DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerPortal, DrawerTitle } from "@repo/ui/components/drawer";
import { DrawerSuspense, DrawerEmptyComplete } from "@/components/drawer-suspense";
import { Spinner } from "@repo/ui/components/spinner";

function DrawerForm() {
    const queryClient = useQueryClient();
    const [step, setStep] = useState<number>(0);
    const { acct_id } = useParams<{ acct_id: string }>();

    const { data: { data } } = useSuspenseQuery({
        queryKey: ["accounts", acct_id],
        queryFn: () => import("@repo/ui/actions/accounts").then(r => r.getAccount(acct_id)),
    });

    const form = useForm({ resolver: zodResolver(accountSchema), defaultValues: data });

    const { mutateAsync, isPending } = useMutation({
        mutationKey: ["accounts", acct_id],
        mutationFn: (data: AccountSchema) => updateAccount(data),
        onSuccess: async (data, variables) => {
            if (!data.success) {
                if (data.error?.param) {
                    form.setError(data.error?.param, { type: "server", message: data.error?.code });
                } else {
                    form.setError("root", { type: "server", message: "Error" });
                }
                return;
            }
            await queryClient.invalidateQueries({ queryKey: ["accounts"] });
            setStep(step + 1);
        }
    });

    if (step === 1)
        return <DrawerEmptyComplete />;

    return (
        <FormProvider {...form}>
            <Form className="flex flex-col gap-6 px-4">
                <AccountForm />
            </Form>
            <DrawerFooter>
                <Button type="submit" disabled={isPending} onClick={form.handleSubmit(v => mutateAsync(v))}>
                    {isPending && <Spinner />} Save changes
                </Button>
                <DrawerClose asChild>
                    <Button variant="outline">Cancel</Button>
                </DrawerClose>
            </DrawerFooter>
        </FormProvider>
    );
}

export default function UpdateAccountModal() {
    return (
        <DrawerSuspense>
            <DrawerPortal>
                <DrawerContent>
                    <DrawerHeader>
                        <DrawerTitle>Are you absolutely sure?</DrawerTitle>
                        <DrawerDescription>This action cannot be undone.</DrawerDescription>
                    </DrawerHeader>
                    <DrawerForm />
                </DrawerContent>
            </DrawerPortal>
        </DrawerSuspense>
    );
}