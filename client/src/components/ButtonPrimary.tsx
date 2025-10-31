import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface ButtonPrimaryProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
}

export const ButtonPrimary = forwardRef<HTMLButtonElement, ButtonPrimaryProps>(
  ({ children, className, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2",
          "min-h-[48px] px-5 py-3",
          "bg-primary text-primary-foreground",
          "rounded-md font-semibold text-base",
          "transition-all duration-200",
          "hover:scale-[1.02] hover:shadow-lg hover:ring-2 hover:ring-primary/50",
          "active:scale-[0.98]",
          "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary focus-visible:ring-offset-2",
          "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100",
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

ButtonPrimary.displayName = "ButtonPrimary";
