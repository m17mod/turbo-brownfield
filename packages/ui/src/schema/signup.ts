import z from "zod";
import { signInSchema } from "@repo/ui/schema/signin";

export const signUpSchema = signInSchema.extend({
    name: z.string().trim().nullish(),
});

export type SignUpSchema = z.infer<typeof signUpSchema>;
