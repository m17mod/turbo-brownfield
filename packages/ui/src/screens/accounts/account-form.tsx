import { useFormContext } from "react-hook-form";
import { ACCOUNT_TYPES, type AccountSchema } from "@repo/ui/schema/accounts";

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@repo/ui/components/form";
import { Input } from "@repo/ui/components/input"
import { Switch } from "@repo/ui/components/switch";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@repo/ui/components/select";

export function AccountForm() {
    const { control } = useFormContext<AccountSchema>();

    return (
        <>
            <FormField control={control} name="email" render={({ field }) => (
                <FormItem>
                    <FormLabel>email</FormLabel>
                    <FormControl>
                        <Input type="email" {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )} />
            <FormField control={control} name="name" render={({ field }) => (
                <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                        <Input {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )} />
            <FormField control={control} name="type" render={({ field }) => (
                <FormItem>
                    <FormLabel>Brand</FormLabel>
                    <Select defaultValue={field.value} onValueChange={field.onChange}>
                        <FormControl>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {ACCOUNT_TYPES.map((value, index) => (
                                <SelectItem key={index} value={value}>{value}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
            )} />
            <FormField control={control} name="status" render={({ field }) => (
                <FormItem>
                    <div className="flex items-center space-x-3">
                        <FormLabel>Status</FormLabel>
                        <FormControl>
                            <Switch
                                checked={field.value === "active"}
                                onCheckedChange={(checked) => field.onChange(checked ? "active" : "inactive")}
                            />
                        </FormControl>
                    </div>
                    <FormMessage />
                </FormItem>
            )} />
        </>
    );
}
