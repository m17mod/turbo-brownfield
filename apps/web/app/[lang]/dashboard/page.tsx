import { PageBody, PageHeader, PageHeaderContent, PageHeaderDescription, PageHeaderHeading } from "@/components/page-header";
import { DashboardBody } from "@/components/body";

export default function DashboardPage() {
    return (
        <article className="flex flex-col gap-8">
            <PageHeader>
                <PageHeaderContent className="items-end">
                    <PageHeaderHeading>Dashboard</PageHeaderHeading>
                </PageHeaderContent>
            </PageHeader>
            <PageBody className="flex flex-col items-center justify-center gap-6 p-6 md:p-10">
                <DashboardBody />
            </PageBody>
        </article>
    );
}
