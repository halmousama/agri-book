import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from "../../utils/cn";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'outline';
}

export const Button = ({ children, className, variant = 'primary', ...props }: ButtonProps) => {
  return (
    <button
      className={cn(
        "px-4 py-2 rounded-lg font-medium transition-all active:scale-95",
        variant === 'primary' && "bg-emerald-700 text-white hover:bg-emerald-800 shadow-md",
        variant === 'outline' && "border-2 border-emerald-700 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-300 dark:text-emerald-300 dark:hover:bg-emerald-900/30",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};
