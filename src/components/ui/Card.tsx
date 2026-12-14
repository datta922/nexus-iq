import React, { useRef } from 'react';
import { cn } from '@/src/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
  spotlight?: boolean;
}

export function Card({
  padding = 'md',
  interactive = false,
  spotlight = false,
  className,
  children,
  onMouseMove,
  ...props
}: CardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const paddings = {
    none: '',
    sm: 'p-4',
    md: 'p-5 sm:p-6',
    lg: 'p-6 sm:p-7',
  };

  const enableSpotlight = spotlight || interactive;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (enableSpotlight && cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      cardRef.current.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
      cardRef.current.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    }
    onMouseMove?.(e);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className={cn(
        'bg-white dark:bg-[#0E1320] border border-[#E3E7EF] dark:border-white/10 rounded-xl shadow-[0_1px_2px_rgba(16,24,40,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.45)] transition-colors duration-150',
        enableSpotlight && 'nx-spotlight-card',
        interactive &&
          'transition-all duration-150 hover:border-[#CFD5DF] dark:hover:border-white/20 hover:shadow-[0_6px_16px_rgba(16,24,40,0.06)] dark:hover:shadow-[0_8px_24px_rgba(0,0,0,0.45)] active:scale-[0.992] cursor-pointer',
        paddings[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
