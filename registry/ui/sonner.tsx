// Toaster (sonner): a floating card with a light edge and no shadow. Sonner's own
// stylesheet has no layer, so it beats Tailwind's utilities: the colours go in
// through its variables and the shadow is removed inline.
import type { ComponentProps, CSSProperties } from "react";
import { Toaster as Sonner } from "sonner";

const fishjam = {
  "--normal-bg": "var(--colors-bg-surface)",
  "--normal-text": "var(--colors-text-default)",
  "--normal-border": "var(--colors-border-emphasis)",
  "--border-radius": "var(--radii-xl)",
  fontFamily: "var(--fonts-body)",
} as CSSProperties;

function Toaster({
  style,
  toastOptions,
  ...props
}: ComponentProps<typeof Sonner>) {
  return (
    <Sonner
      className="toaster group"
      style={{ ...fishjam, ...style }}
      toastOptions={{
        ...toastOptions,
        style: { boxShadow: "none", ...toastOptions?.style },
        classNames: {
          description: "text-soft!",
          actionButton: "bg-primary! text-primary-foreground!",
          cancelButton: "bg-muted! text-foreground!",
          ...toastOptions?.classNames,
        },
      }}
      {...props}
    />
  );
}

export { Toaster };
