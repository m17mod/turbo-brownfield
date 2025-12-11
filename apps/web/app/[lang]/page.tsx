"use client";

import { useAuth } from "@repo/hooks/auth";
import {
    PageBody,
    PageHeader,
    PageHeaderContent,
    PageHeaderDescription,
    PageHeaderHeading
} from "@/components/page-header";
import { Card, CardContent } from "@repo/ui/components/card";
import * as React from "react";
import {Link} from "@repo/hooks/api/router";
import {Button} from "@repo/ui/components/button";
import {T} from "@repo/ui/components/t";

export default function Home() {
    const { roles, isAuthenticated } = useAuth();

  return (
      <article className="flex flex-col gap-8">
          <PageHeader>
                <PageHeaderContent className="items-end">
                    <PageHeaderHeading>Landing page</PageHeaderHeading>
                </PageHeaderContent>
                <PageHeaderDescription>CTA</PageHeaderDescription>
            </PageHeader>
          <PageBody className="flex flex-col items-center justify-center gap-6 p-6 md:p-10">
              <Card className="w-full max-w-sm">
                  <CardContent className="flex flex-col gap-4">
                      {isAuthenticated
                          ? (
                              <>
                                  <Button type="button" className="w-full" asChild>
                                      <Link href={"/dashboard"}>
                                          <T id="Go to Dashboard" />
                                      </Link>
                                  </Button>
                                  {roles?.includes("admin") && (
                                      <Button type="button" className="w-full" asChild>
                                          <Link href={"/admin"}>
                                              <T id="Go to Admin Dashboard" />
                                          </Link>
                                      </Button>
                                  )}
                              </>
                          ) : (
                              <>
                                  <Button type="button" className="w-full" asChild>
                                      <Link href={"/login"}>
                                          <T id="Login" />
                                      </Link>
                                  </Button>

                                  <Button type="button" className="w-full" asChild>
                                      <Link href={"/register"}>
                                          <T id="Register" />
                                      </Link>
                                  </Button>
                              </>
                          )
                      }
                  </CardContent>
              </Card>
          </PageBody>
      </article>
  );
}
