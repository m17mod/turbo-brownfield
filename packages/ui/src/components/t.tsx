"use client";

import { FormattedMessage } from "react-intl";
import { Props } from "react-intl/src/components/message";

function T({ id, ...props }: Props) {
    if (!id) return null;

    return (
        <FormattedMessage
            id={id}
            {...props}
        />
    );
}

export { T }
