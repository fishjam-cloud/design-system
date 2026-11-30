// Input: 48px, a light edge, the focus ring drawn as a 2px shadow like the
// marketing site's form controls.
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-12 w-full min-w-0 rounded-md border border-input bg-transparent px-4 py-2",
        "text-base text-foreground transition-shadow outline-none",
        "selection:bg-primary selection:text-primary-foreground placeholder:text-placeholder",
        "file:inline-flex file:h-8 file:border-0 file:bg-transparent",
        "file:text-sm file:font-medium file:text-foreground",
        "focus-visible:ring-2 focus-visible:ring-ring",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-destructive",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
