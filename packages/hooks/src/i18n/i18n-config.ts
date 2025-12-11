export const defaultLocale: string = "en-US";

export const i18n = {
    // fallback language
    defaultLocale,
    // supported languages
    locales: [defaultLocale, "ar-SA"] as string[],
    // If set to false, `/default`, will redirect to `/`
    prefixDefault: false,
    // Cookie name
    cookieName: "locale",

    // localeDetection?: false;
} as const;

export type Locale = (typeof i18n)["locales"][number];
