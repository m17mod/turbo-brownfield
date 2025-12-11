import { useIntl, type PrimitiveType } from "react-intl";
import { useI18n } from "./useI18n";

export { IntlProvider } from "./provider";

export function useT (ns?: string) {
    const intl = useIntl();

    const t = (id: string, values?: Record<string, PrimitiveType>) => {
        return intl.formatMessage({ id }, values);
    };

    return {
        t,
        i18n: useI18n(),
    };
}

export {
    useIntl,
};
