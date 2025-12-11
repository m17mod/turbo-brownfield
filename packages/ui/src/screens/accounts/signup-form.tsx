import { useFormContext } from "react-hook-form";
import type { SignUpSchema } from "@repo/ui/schema/signup";

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@repo/ui/components/form";
import { Input } from "@repo/ui/components/input"
import { T } from "@repo/ui/components/t";

export function SignUpForm() {
    const { control } = useFormContext<SignUpSchema>();

    return (
        <>
            <FormField control={control} name="email" render={({ field }) => (
                <FormItem>
                    <FormLabel>
                        <T id="Email" />
                    </FormLabel>
                    <FormControl>
                        <Input type="email" {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )} />
            <FormField control={control} name="name" render={({ field }) => (
                <FormItem>
                    <FormLabel>
                        <T id="Full name" />
                    </FormLabel>
                    <FormControl>
                        <Input type="text" {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )} />
            <FormField control={control} name="password" render={({ field }) => (
                <FormItem>
                    <FormLabel>
                        <T id="Password" />
                    </FormLabel>
                    <FormControl>
                        <Input type="password" {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )} />
        </>
    );
}
