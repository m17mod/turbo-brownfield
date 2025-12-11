"use client";

import { useAuth } from "@repo/hooks/auth";
import { useMutation } from "@tanstack/react-query";
import { Form, FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signInSchema, type SignInSchema } from "@repo/ui/schema/signin";

import { TriangleAlertIcon } from "lucide-react";
import { SignInForm } from "@repo/ui/screens/accounts/signin-form";
import { Button } from "@repo/ui/components/button";
import { Card, CardContent, CardHeader, CardTitle } from "@repo/ui/components/card";
import { Spinner } from "@repo/ui/components/spinner";
import { Link } from "@repo/hooks/api/router";
import { T } from "@repo/ui/components/t";

export default function LoginPage() {
    const { signIn } = useAuth();

    const form = useForm({
        resolver: zodResolver(signInSchema)
    });

    const { mutateAsync, isPending } = useMutation({
        mutationFn: (data: SignInSchema) => signIn(data),
        onSuccess: async (data) => {
            if (!data.ok) {
                form.setError("root", { type: "server", message: data.error?.message || "Something went wrong" });
                return;
            }
        }
    });

    return (
        <div className="bg-muted flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
            <div className="flex w-full max-w-sm flex-col gap-6">
                <div className="flex flex-col gap-6">
                    <Card>
                        <CardHeader className="text-center">
                            <CardTitle className="text-xl">
                                <T id="Welcome back" />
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
                                    <SignInForm />
                                    <Button
                                        type="submit"
                                        className="w-full"
                                        disabled={isPending}
                                        onClick={form.handleSubmit(v => mutateAsync(v))}
                                    >
                                        {isPending && <Spinner />}
                                        <T id="Login" />
                                    </Button>
                                </Form>
                            </FormProvider>
                            <div className="text-center text-sm">
                                <T id="Dont have an account?" />
                                {" "}
                                <Link href="/register" className="underline underline-offset-4">
                                    <T id="Sign up" />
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
