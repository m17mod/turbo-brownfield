// "server-only";
"use server";

import { createIntl } from "@formatjs/intl";
import type { MessageFormatElement } from "react-intl";
import type { Locale } from "./i18n-config";

// export const getMessages = (locale: string): Record<string, MessageFormatElement[]> | Record<string, string> => {
//     // eslint-disable-next-line @typescript-eslint/no-require-imports
//     return require(`@repo/utils/locales/${locale.substring(0, 2)}/translation.json`);
// };

export async function getMessages (locale: Locale): Promise<Record<string, MessageFormatElement[]> | Record<string, string>> {
    return (await import(`@repo/utils/locales/${locale.substring(0, 2)}/translation.json`)).default;
}

export default async function getIntl(locale: string) {
    return createIntl({
        locale,
        // defaultLocale: "en-US",
        messages: await getMessages(locale),
        // timeZone: "",
    });
}
