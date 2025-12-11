import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";
// import "@repo/ui/styles/globals.css";

import { AuthProvider } from "@repo/hooks/src/auth";
import { ThemeProvider } from "next-themes";
import { attribute, defaultTheme, storageKey } from "@repo/hooks/src/theme/settings";


import { IntlProvider } from "@repo/hooks/src/i18n/provider";
import { i18n, Locale } from "@repo/hooks/i18n/i18n-config";
import { dir } from "@repo/hooks/src/i18n/utils";
import getIntl from "@repo/hooks/src/i18n/intl";
import { QueryProvider } from "@repo/hooks/src/query-client-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Example",
  description: "home page",
};

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ lang: Locale }>;
}>) {
  const { lang } = await params;
  // const lang = (await cookies()).get("locale")?.value;
  const intl = await getIntl(lang || i18n.defaultLocale);

  return (
    <html lang={ lang || i18n.defaultLocale } dir={dir(lang)} suppressHydrationWarning>
      <body
          className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <QueryProvider>
          <AuthProvider>
            <ThemeProvider attribute={attribute} defaultTheme={defaultTheme} storageKey={storageKey} enableSystem disableTransitionOnChange enableColorScheme>
              <IntlProvider defaultLocale={i18n.defaultLocale} locale={intl.locale} messages={intl.messages}>
                {children}
              </IntlProvider>
            </ThemeProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
