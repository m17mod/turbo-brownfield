export const set = async (key: string, value: string) => {
    localStorage.setItem(key, value);
}

export const get = async (key: string): Promise<string | null> => {
    const value = localStorage.getItem(key);
    return value ?? null;
}

export const remove = async (key: string) => {
    localStorage.removeItem(key);
}

export const clear = async () => {
    localStorage.clear();
}
