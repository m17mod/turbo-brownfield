"use client";

import Link from "next/link";
import { useCallback } from "react";
import { useRouter as nextUseRouter } from "next/navigation";

type Href = string | {
    pathname: string;
    params?: string | null | undefined;
};

interface NavigationOptions {}

interface AppRouterInstance {
    push(href: Href, options?: NavigationOptions): void;
    replace(href: Href, options?: NavigationOptions): void;
    reload(): void;
}

const processHref = (href: Href) => {
    if (typeof href === "string") {
        return href;
    }

    return `${href.pathname}?${href.params ? new URLSearchParams(href.params).toString() : ""}`;
};

export function useRouter(): AppRouterInstance {
    const router = nextUseRouter();

    const push = useCallback(
        (href: string, options?: NavigationOptions) => {
            router.push(processHref(href), options)
        }, [router]
    );

    const replace = useCallback(
        (href: string, options?: NavigationOptions) => {
            router.replace(processHref(href), options);
        }, [router]
    );

    const reload = useCallback(
        () => {
            router.refresh();
        }, [router]
    );

    return {
        push,
        replace,
        reload,
    };
}

export {
    Link
};