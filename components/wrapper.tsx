import { cn } from "@/lib/utils";
import type { ComponentPropsWithRef } from "react";

interface WrapperProps extends ComponentPropsWithRef<"div"> {
    children: React.ReactNode;
    fluid?: boolean;
}

export default function Wrapper({ children, fluid, className, ...props }: WrapperProps) {
    return (
        <div className={cn("mx-auto px-4 max-w-7xl", className, fluid ? "container min-w-full md:px-10 md:py-10" : "")} {...props}>
            {children}
        </div>
    );
}
