import { useFormContext } from "react-hook-form";
import type { SignInSchema } from "@repo/ui/schema/signin";

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@repo/ui/components/form";
import { Input } from "@repo/ui/components/input"
import { Switch } from "@repo/ui/components/switch";
import { T } from "@repo/ui/components/t";

export function SignInForm() {
    const { control } = useFormContext<SignInSchema>();

    return (
        <>
            <FormField control={control} name="email" render={({ field }) => (
                <FormItem>
                    <FormLabel>
                        <T id="Email" />
                    </FormLabel>
                    <FormControl>
                        <Input {...field} value={field.value ?? ""} />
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
