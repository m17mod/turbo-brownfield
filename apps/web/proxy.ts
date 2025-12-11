import { NextResponse, type NextRequest } from "next/server";
import { match as matchLocale } from "@formatjs/intl-localematcher";
import Negotiator from "negotiator";
import { REFRESH_TOKEN } from "@repo/utils/constants";
import { i18n } from "@repo/hooks/i18n/i18n-config";

function getLocale(request: NextRequest): string | undefined {
    const { defaultLocale, locales } = i18n;

    // Negotiator expects plain object so we need to transform headers
    const negotiatorHeaders: Record<string, string> = {
        "Accept-Language": request.headers.get("Accept-Language") || "",
    };
    request.headers.forEach((value, key) => (negotiatorHeaders[key] = value));

    // Use negotiator and intl-localematcher to get best locale
    const languages = new Negotiator({ headers: negotiatorHeaders }).languages(locales);

    const locale = matchLocale(languages, locales, defaultLocale);

    return locale;
}

export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    const { cookieName, defaultLocale, locales, prefixDefault } = i18n;

    const responseOptions = {
        request: {
            headers: new Headers(request.headers)
        }
    };

    let response = NextResponse.next(responseOptions);

    let cookieLocale;
    // check cookie for locale
    const cookieValue = request.cookies.get(cookieName)?.value;

    if (cookieValue && locales.includes(cookieValue)) {
        cookieLocale = cookieValue;
    }

    const pathLocale = locales.find(
        locale =>
            pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
    );

    // check cookie for locale
    if (!pathLocale) {
        let locale: string|undefined = cookieLocale;

        // if no cookie, detect locale with localeDetector
        if (!locale) {
            locale = getLocale(request);
        }

        if (!locales.includes(locale!)) {
            console.warn('The localeDetector callback must return a locale included in your locales array. Reverting to using defaultLocale.');

            locale = defaultLocale;
        }

        let newPath = `${locale}${pathname}`;

        // this avoids double redirect: `/` => `/en/` => `/en`
        if (pathname === '/') {
            newPath = newPath.slice(0, -1);
        }

        request.nextUrl.pathname = newPath;

        if (prefixDefault || locale !== defaultLocale) {
            response = NextResponse.redirect(request.nextUrl);
        } else {
            response = NextResponse.rewrite(request.nextUrl, responseOptions);
        }
    } else {
        // If `/default`, redirect to `/`
        if (!prefixDefault && pathLocale === defaultLocale) {
            const pathWithoutLocale = pathname.slice(`/${pathLocale}`.length) || '/';

            request.nextUrl.pathname = pathWithoutLocale;
            response = NextResponse.redirect(request.nextUrl);
        }

        if (!cookieLocale) {
            response.cookies.set(cookieName, pathLocale, {
                path: request.nextUrl.basePath || undefined,
                sameSite: 'strict',
                maxAge: 31536000 // one year
            });
        }
    }

    response.headers.set("Content-Language", pathLocale || defaultLocale);

    return response;
}

export const config = {
    matcher: [
        "/((?!api|static|.*\\..*|_next).*)",
    ],
};
