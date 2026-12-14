import React from 'react';
import { cn } from '@/src/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  className,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'bg-[#E87524] hover:bg-[#D26418] text-white border border-transparent shadow-[0_1px_2px_rgba(232,117,36,0.28),inset_0_1px_0_rgba(255,255,255,0.18)]',
    secondary:
      'bg-[#20242D] hover:bg-[#2D3340] dark:bg-[#151C2F] dark:hover:bg-[#1D2740] text-white border border-transparent dark:border-white/10',
    outline:
      'bg-white dark:bg-[#0E1320] hover:bg-[#F5F7FA] dark:hover:bg-[#151C2F] text-[#252A34] dark:text-[#F1F5F9] border border-[#E3E7EF] dark:border-white/10',
    ghost:
      'bg-transparent hover:bg-[#F1F4F9] dark:hover:bg-[#151C2F] text-[#5E687B] dark:text-[#A1ADC2] hover:text-[#1D222B] dark:hover:text-[#F1F5F9] border border-transparent',
    danger:
      'bg-[#D9534F] hover:bg-[#C3423E] text-white border border-transparent',
  };

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'h-8 px-3 text-xs gap-1.5 rounded-md',
    md: 'h-9 px-4 text-[13px] gap-2 rounded-lg',
    lg: 'h-11 px-5 text-sm gap-2 rounded-lg',
  };

  return (
    <button
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center font-medium whitespace-nowrap shrink-0 transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E87524]/40 disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin"
        />
      )}
      {children}
    </button>
  );
}
