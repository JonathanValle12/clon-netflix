"use client"

import { ReactNode } from "react";
import { scrollBehavior } from "@/lib/utils";

interface ScrollLinkProps {
    targetId: string;
    className?: string;
    children: ReactNode;
}

export function ScrollLink({ targetId, className, children }: ScrollLinkProps) {
    const handleClick = () => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
    };

    return (
        <button type="button" className={className} onClick={handleClick}>
            {children}
        </button>
    )
}
