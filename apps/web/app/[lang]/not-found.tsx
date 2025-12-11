import Link from 'next/link';
import {Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle} from "@repo/ui/components/empty";
import {Button} from "@repo/ui/components/button";

export default function NotFound() {
    return (
        <Empty>
            <EmptyHeader>
                <EmptyTitle>404 - Not Found</EmptyTitle>
                <EmptyDescription>
                    The page you&apos;re looking for doesn&apos;t exist.
                </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
                <Button variant="outline" size="sm" className="rounded-full" asChild>
                    <Link href="/">
                        Go Back Home
                    </Link>
                </Button>
            </EmptyContent>
        </Empty>
    );
}
