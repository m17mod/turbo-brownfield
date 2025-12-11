import { useIntl } from "react-intl";
import { usePathname, useRouter } from 'next/navigation';
import * as storage from "../api/storage";
import { i18n as i18nConfig } from "./i18n-config";
import {dir} from "./utils";

export function useI18n() {
    const router = useRouter();
    const pathname = usePathname();
    const intl = useIntl();

    const language = () => {
        return intl.locale;
    }

    const isRTL = dir(intl.locale) === "rtl";

    const changeLanguage = async (locale: string) => {
        const currentLocale = language();

        await storage.set(i18nConfig.cookieName, locale);

        if (currentLocale === i18nConfig.defaultLocale && !i18nConfig.prefixDefault) {
            router.push("/" + locale + pathname);
        } else {
            router.push(pathname.replace(`/${currentLocale}`, `/${locale}`));
        }

        router.refresh();
    }

    return {
        language: language(),
        changeLanguage,
        isRTL,
    };
}

