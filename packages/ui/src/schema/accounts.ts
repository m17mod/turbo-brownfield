import z from "zod";

export const accountSchema = z.object({
    id: z.string().optional(),
    email: z.string().trim().nullish(),
    image: z.string().nullish(),
    name: z.string().trim().nonempty("Empty"),
    password: z.string().trim().nullish(),
    status: z.enum(["active", "inactive"]).optional(),
    type: z.enum(["standard", "admin"]).optional(),
});

export type AccountSchema = z.infer<typeof accountSchema>;
export const ACCOUNT_TYPES = accountSchema.shape.type.def.innerType.options;
