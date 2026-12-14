import React from 'react';
import { FolderOpen } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { Button } from './Button';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center py-12 px-6 border border-dashed border-[#E3E7EF] dark:border-white/10 rounded-xl bg-[#F9FAFB] dark:bg-[#151C2F]/60',
        className
      )}
    >
      <div className="w-10 h-10 rounded-lg bg-white dark:bg-[#0E1320] border border-[#E3E7EF] dark:border-white/10 flex items-center justify-center text-[#5E687B] dark:text-[#A1ADC2] mb-3">
        {icon || <FolderOpen className="w-5 h-5" />}
      </div>
      <h3 className="text-sm font-semibold text-[#1D222B] dark:text-[#F1F5F9] mb-1">{title}</h3>
      <p className="text-xs text-[#5E687B] dark:text-[#A1ADC2] max-w-sm mb-4">{description}</p>
      {actionLabel && onAction && (
        <Button size="sm" variant="outline" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'nx-skeleton-shimmer rounded-md bg-[#E5E8ED]/80 dark:bg-[#151C2F]',
        className
      )}
    />
  );
}

interface ProgressProps {
  value: number;
  tone?: 'orange' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}

export function Progress({ value, tone = 'orange', className }: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const barColors = {
    orange: 'bg-[#E87524]',
    success: 'bg-[#159B68]',
    warning: 'bg-[#D99A24]',
    danger: 'bg-[#D9534F]',
    info: 'bg-[#3985D6]',
  };
  return (
    <div
      className={cn(
        'w-full h-1.5 rounded-full bg-[#ECEFF3] dark:bg-[#151C2F] overflow-hidden',
        className
      )}
    >
      <div
        className={cn('h-full rounded-full transition-all duration-300', barColors[tone])}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
