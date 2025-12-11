import { PageBody, PageHeader, PageHeaderContent, PageHeaderHeading } from "@/components/page-header";
import { AccountTable } from "@repo/ui/screens/accounts/account-table";

export default function Brands() {
    return (
        <article className="flex flex-col gap-8">
            <PageHeader>
                <PageHeaderContent>
                    <PageHeaderHeading>Accounts</PageHeaderHeading>
                </PageHeaderContent>
            </PageHeader>
            <PageBody>
                <AccountTable />
            </PageBody>
        </article>
    );
}
