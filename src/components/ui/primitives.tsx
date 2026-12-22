import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94436] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        primary: "bg-[#D94436] text-white hover:bg-[#bf372a] shadow-sm",
        gold: "bg-[#090F43] text-white hover:bg-[#131D63] shadow-sm",
        coral: "bg-[#D94436] text-white hover:bg-[#bf372a] shadow-sm",
        outline:
          "border border-[#D94436] bg-white text-[#D94436] hover:bg-[#D94436]/5",
        ghost: "text-[#222222] hover:bg-[#F5F1EB]",
        danger: "bg-red-700 text-white hover:bg-red-800",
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
    default: "bg-[#EFEAE2] text-[#222222]",
    gold: "bg-[#D94436]/10 text-[#D94436] border border-[#D94436]/30",
    navy: "bg-[#222222] text-white",
    success: "bg-[#090F43]/10 text-[#090F43] border border-[#090F43]/30",
    warning: "bg-amber-50 text-amber-800 border border-amber-200",
    danger: "bg-red-50 text-red-700 border border-red-200",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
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
        "flex h-10 w-full rounded border border-[#D4CEC3] bg-white px-3 py-2 text-sm text-[#222222] placeholder:text-[#222222]/45 transition-colors focus:border-[#090F43] focus:outline-none focus:ring-2 focus:ring-[#090F43]/20 disabled:cursor-not-allowed disabled:opacity-50",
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
        "flex min-h-[96px] w-full rounded border border-[#D4CEC3] bg-white px-3 py-2 text-sm text-[#222222] placeholder:text-[#222222]/45 transition-colors focus:border-[#090F43] focus:outline-none focus:ring-2 focus:ring-[#090F43]/20 disabled:cursor-not-allowed disabled:opacity-50",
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
        "flex h-10 w-full rounded border border-[#D4CEC3] bg-white px-3 py-2 text-sm text-[#222222] transition-colors focus:border-[#090F43] focus:outline-none focus:ring-2 focus:ring-[#090F43]/20 disabled:cursor-not-allowed disabled:opacity-50",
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
      className={cn("animate-pulse rounded bg-[#EFEAE2]", className)}
      aria-hidden="true"
    />
  );
}
