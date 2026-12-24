import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

const variants = cva(
  "inline-flex items-center justify-center gap-2 rounded-md font-medium min-h-11 px-4 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60",
  {
    variants: {
      variant: {
        default: "primary",
        outline:
          "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]",
        ghost: "text-button",
      },
    },
    defaultVariants: { variant: "default" },
  },
);
export function Button({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof variants> & { asChild?: boolean }) {
  const Component = asChild ? Slot : "button";
  return (
    <Component
      className={twMerge(clsx(variants({ variant }), className))}
      {...props}
    />
  );
}
