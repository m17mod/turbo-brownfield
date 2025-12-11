import z from "zod";

export const signInSchema = z.object({
    email: z
        .email("Please enter a valid email.")
        .trim()
        .nonempty(),
    password: z
        .string("Please enter a valid password.")
        .min(6, "Password is too short")
        .max(12, "Password is too long")
        .trim()
        .nonempty(),
});

export type SignInSchema = z.infer<typeof signInSchema>;
