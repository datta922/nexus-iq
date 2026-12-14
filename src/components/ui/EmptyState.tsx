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
        'flex flex-col items-center justify-center text-center py-12 px-6 border border-dashed border-[#E5E8ED] dark:border-[#262E3D] rounded-xl bg-[#F9FAFB] dark:bg-[#1C222D]/50',
        className
      )}
    >
      <div className="w-10 h-10 rounded-lg bg-white dark:bg-[#161B24] border border-[#E5E8ED] dark:border-[#262E3D] flex items-center justify-center text-[#697386] mb-3">
        {icon || <FolderOpen className="w-5 h-5" />}
      </div>
      <h3 className="text-sm font-semibold text-[#252A34] dark:text-[#F1F4F9] mb-1">{title}</h3>
      <p className="text-xs text-[#697386] dark:text-[#9299A5] max-w-sm mb-4">{description}</p>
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
        'animate-pulse rounded-md bg-[#E5E8ED]/70 dark:bg-[#262E3D]',
        className
      )}
    />
  );
}

interface ProgressProps {
  value: number;
  tone?: 'orange' | 'success' | 'warning' | 'danger';
  className?: string;
}

export function Progress({ value, tone = 'orange', className }: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const barColors = {
    orange: 'bg-[#E87524]',
    success: 'bg-[#159B68]',
    warning: 'bg-[#D99A24]',
    danger: 'bg-[#D9534F]',
  };
  return (
    <div
      className={cn(
        'w-full h-1.5 rounded-full bg-[#ECEFF3] dark:bg-[#262E3D] overflow-hidden',
        className
      )}
    >
      <div
        className={cn('h-full rounded-full transition-all duration-200', barColors[tone])}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
