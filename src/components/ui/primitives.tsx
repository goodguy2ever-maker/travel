import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        primary: "bg-[#101D2C] text-[#F8F7F3] hover:bg-[#1a2d44] shadow-sm",
        gold: "bg-[#C6A66B] text-[#101D2C] font-semibold hover:bg-[#b59356] shadow-sm",
        outline:
          "border border-[#101D2C]/20 bg-transparent text-[#101D2C] hover:bg-[#101D2C]/5",
        ghost: "text-[#101D2C] hover:bg-[#101D2C]/5",
        danger: "bg-red-600 text-white hover:bg-red-700",
      },
      size: {
        sm: "h-9 px-3.5 text-xs",
        md: "h-11 px-5 text-sm",
        lg: "h-12 px-7 text-base",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
);
Button.displayName = "Button";

export function Badge({
  children,
  variant = "default",
  className,
}: {
  children: React.ReactNode;
  variant?: "default" | "gold" | "navy" | "success" | "warning" | "danger";
  className?: string;
}) {
  const styles: Record<string, string> = {
    default: "bg-[#E9EAEC] text-[#222831]",
    gold: "bg-[#C6A66B]/18 text-[#8A6B32] border border-[#C6A66B]/40",
    navy: "bg-[#101D2C] text-[#F8F7F3]",
    success: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    warning: "bg-amber-50 text-amber-800 border border-amber-200",
    danger: "bg-red-50 text-red-700 border border-red-200",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "flex h-11 w-full rounded-lg border border-[#101D2C]/15 bg-white px-3.5 py-2 text-sm text-[#222831] placeholder:text-[#222831]/45 transition-colors focus:border-[#C6A66B] focus:outline-none focus:ring-2 focus:ring-[#C6A66B]/25 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "flex min-h-[100px] w-full rounded-lg border border-[#101D2C]/15 bg-white px-3.5 py-2.5 text-sm text-[#222831] placeholder:text-[#222831]/45 transition-colors focus:border-[#C6A66B] focus:outline-none focus:ring-2 focus:ring-[#C6A66B]/25 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "flex h-11 w-full rounded-lg border border-[#101D2C]/15 bg-white px-3.5 py-2 text-sm text-[#222831] transition-colors focus:border-[#C6A66B] focus:outline-none focus:ring-2 focus:ring-[#C6A66B]/25 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("animate-pulse rounded-xl bg-[#E9EAEC]/80", className)}
      aria-hidden="true"
    />
  );
}
