import React from 'react';
import { cn } from '@/src/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
}

export function Card({
  padding = 'md',
  interactive = false,
  className,
  children,
  ...props
}: CardProps) {
  const paddings = {
    none: '',
    sm: 'p-4',
    md: 'p-5 sm:p-6',
    lg: 'p-6 sm:p-7',
  };

  return (
    <div
      className={cn(
        'bg-white dark:bg-[#161B24] border border-[#E5E8ED] dark:border-[#262E3D] rounded-xl shadow-[0_1px_2px_rgba(16,24,40,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.28)]',
        interactive &&
          'transition-all duration-150 hover:border-[#CFD5DF] dark:hover:border-[#39455A] hover:shadow-[0_4px_12px_rgba(16,24,40,0.06)] dark:hover:shadow-[0_4px_14px_rgba(0,0,0,0.35)] cursor-pointer',
        paddings[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
