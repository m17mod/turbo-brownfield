"use client";

import { useLayoutEffect } from "react";
import { redirect } from "next/navigation";

export default function EditPage() {
    useLayoutEffect(() => {
        redirect("/admin/accounts");
    }, []);

    return null;
}
