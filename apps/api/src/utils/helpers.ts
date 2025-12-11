import bcrypt from "bcrypt";

const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS);

// *** Hash password *** //
export async function hashPassword(password: string) {
    const salt = await bcrypt.genSalt(saltRounds);
    return await bcrypt.hash(password, salt);
}

// *** Compare password *** //
export async function comparePassword(password: string, hashPassword: string) {
    return await bcrypt.compare(password, hashPassword);
}
