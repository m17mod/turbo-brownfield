"use client";

import { useAuth } from "@repo/hooks/auth";
import { useMutation } from "@tanstack/react-query";
import { Form, FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signUpSchema, type SignUpSchema } from "@repo/ui/schema/signup";

import { Card, CardContent, CardHeader, CardTitle } from "@repo/ui/components/card";
import { Button } from "@repo/ui/components/button";
import { Link } from "@repo/hooks/api/router";
import { Spinner } from "@repo/ui/components/spinner";
import { SignUpForm } from "@repo/ui/screens/accounts/signup-form";
import { T } from "@repo/ui/components/t";
import {TriangleAlertIcon} from "lucide-react";

export default function RegisterPage() {
    const { signIn, signUp } = useAuth();

    const form = useForm({
        resolver: zodResolver(signUpSchema),
    });

    const { mutateAsync, isPending } = useMutation({
        mutationFn: (data: SignUpSchema) => signUp(data),
        onSuccess: async (data, variables) => {
            if (!data.ok) {
                form.setError("root", { type: "server", message: data.error?.message || "Something went wrong" });
                return;
            }
            await signIn({ email: variables.email, password: variables.password });
        }
    });

    return (
        <div className="bg-muted flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
            <div className="flex w-full max-w-sm flex-col gap-6">
                <div className="flex flex-col gap-6">
                    <Card>
                        <CardHeader className="text-center">
                            <CardTitle className="text-xl">
                                <T id="Create your account" />
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-6">
                            <FormProvider {...form}>
                                <Form className="flex flex-col gap-6">
                                    {form?.formState?.errors?.root && (
                                        <div className="flex gap-1 rounded-md bg-destructive p-3">
                                            <TriangleAlertIcon className="size-4 m-1" />
                                            {form?.formState?.errors?.root?.message}
                                        </div>
                                    )}
                                    <SignUpForm />
                                    <Button
                                        type="submit"
                                        className="w-full"
                                        disabled={isPending}
                                        onClick={form.handleSubmit(v => mutateAsync(v))}
                                    >
                                        {isPending && <Spinner />}
                                        <T id="Create account" />
                                    </Button>
                                </Form>
                            </FormProvider>
                            <div className="text-center text-sm">
                                <T id="Already have an account?" />
                                {" "}
                                <Link href="/login" className="underline underline-offset-4">
                                    <T id="Sign in" />
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                    <div className="text-muted-foreground *:[a]:hover:text-primary text-center text-xs text-balance *:[a]:underline *:[a]:underline-offset-4">
                        By clicking continue, you agree to our <a href="#">Terms of Service</a>{" "}
                        and <a href="#">Privacy Policy</a>.
                    </div>
                </div>
            </div>
        </div>
    );
}
