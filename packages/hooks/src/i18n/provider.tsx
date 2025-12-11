"use client";

import { IntlProvider as ReactIntlProvider, MissingTranslationError, type IntlConfig } from 'react-intl';

export function IntlProvider({ children, ...intl /*namespace*/ }: React.PropsWithChildren<IntlConfig>) {
    return (
        <ReactIntlProvider
            {...intl}
            onError={(err) => {
                if (err instanceof MissingTranslationError) {
                    return null;
                }
            }}
        >
            {children}
        </ReactIntlProvider>
    );
}
