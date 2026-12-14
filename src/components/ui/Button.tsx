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
      'bg-[#E87524] hover:bg-[#D26418] text-white border border-transparent shadow-xs',
    secondary:
      'bg-[#20242D] hover:bg-[#2D3340] dark:bg-[#2A3140] dark:hover:bg-[#353E50] text-white border border-transparent',
    outline:
      'bg-white dark:bg-[#161B24] hover:bg-[#F9FAFB] dark:hover:bg-[#1C222D] text-[#252A34] dark:text-[#F1F4F9] border border-[#E5E8ED] dark:border-[#262E3D]',
    ghost:
      'bg-transparent hover:bg-[#F5F6F8] dark:hover:bg-[#1C222D] text-[#697386] dark:text-[#A6B0C2] hover:text-[#252A34] dark:hover:text-[#F1F4F9] border border-transparent',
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
        'inline-flex items-center justify-center font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E87524]/40 disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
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
