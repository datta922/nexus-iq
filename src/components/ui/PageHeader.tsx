import React from 'react';
import { cn } from '@/src/lib/utils';
import { BackButton } from './BackButton';

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  showBack?: boolean;
  backTo?: string;
  backLabel?: string;
  className?: string;
}

export function PageHeader({
  title,
  description,
  actions,
  showBack = true,
  backTo = '/dashboard',
  backLabel = 'Back',
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-5 border-b border-[#E5E8ED] dark:border-[#262E3D]',
        className
      )}
    >
      <div className="space-y-1.5 min-w-0">
        {showBack && (
          <div className="no-print">
            <BackButton fallbackTo={backTo} label={backLabel} />
          </div>
        )}
        <h1 className="text-[24px] leading-tight font-bold tracking-tight text-[#252A34] dark:text-[#F1F4F9]">
          {title}
        </h1>
        {description && (
          <p className="text-[13px] text-[#697386] dark:text-[#A6B0C2] max-w-2xl">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>
      )}
    </div>
  );
}

interface SectionHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function SectionHeader({ title, description, action, className }: SectionHeaderProps) {
  return (
    <div className={cn('flex items-end justify-between gap-4', className)}>
      <div className="space-y-0.5 min-w-0">
        <h2 className="text-[16px] font-semibold text-[#252A34] dark:text-[#F1F4F9]">{title}</h2>
        {description && (
          <p className="text-xs text-[#697386] dark:text-[#9299A5]">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
