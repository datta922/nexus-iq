import { AlertCircle, AlertTriangle, CheckCircle2, Clock, Info, XCircle } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export type StatusTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'orange';

interface StatusBadgeProps {
  label: string;
  tone?: StatusTone;
  showIcon?: boolean;
  className?: string;
}

export function StatusBadge({
  label,
  tone = 'neutral',
  showIcon = true,
  className,
}: StatusBadgeProps) {
  const styles: Record<StatusTone, string> = {
    success:
      'text-[#127C53] dark:text-[#34D399] bg-[#ECFDF5] dark:bg-[#132C22] border-[#BCEAD5] dark:border-[#1E4736]',
    warning:
      'text-[#A16D0F] dark:text-[#FBBF24] bg-[#FEF8EC] dark:bg-[#2F2514] border-[#F6DFB0] dark:border-[#4D3B1A]',
    danger:
      'text-[#B93A37] dark:text-[#F87171] bg-[#FEF2F2] dark:bg-[#311A1B] border-[#F8CCCC] dark:border-[#4E2627]',
    info:
      'text-[#2566AD] dark:text-[#60A5FA] bg-[#EFF6FF] dark:bg-[#17263A] border-[#C5DDF9] dark:border-[#243B59]',
    orange:
      'text-[#C25811] dark:text-[#FB923C] bg-[#FFF3E9] dark:bg-[#312015] border-[#FAD7BC] dark:border-[#4F321E]',
    neutral:
      'text-[#4B5565] dark:text-[#A6B0C2] bg-[#F5F6F8] dark:bg-[#1C222D] border-[#E5E8ED] dark:border-[#262E3D]',
  };

  const Icon =
    tone === 'success'
      ? CheckCircle2
      : tone === 'warning'
      ? AlertTriangle
      : tone === 'danger'
      ? XCircle
      : tone === 'orange'
      ? Clock
      : tone === 'info'
      ? Info
      : AlertCircle;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-medium rounded-md border whitespace-nowrap shrink-0',
        styles[tone],
        className
      )}
    >
      {showIcon && <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />}
      <span>{label}</span>
    </span>
  );
}

export function getToneForValue(value: string): StatusTone {
  const v = value.toLowerCase();
  if (
    v === 'healthy' ||
    v === 'passed' ||
    v === 'success' ||
    v === 'connected' ||
    v === 'completed' ||
    v === 'done' ||
    v === 'merged' ||
    v === 'approved' ||
    v === 'resolved' ||
    v === 'published'
  ) {
    return 'success';
  }
  if (
    v === 'critical' ||
    v === 'failed' ||
    v === 'at risk' ||
    v === 'blocked' ||
    v === 'sync error' ||
    v === 'blocker' ||
    v === 'disconnected'
  ) {
    return 'danger';
  }
  if (
    v === 'warning' ||
    v === 'needs attention' ||
    v === 'watch' ||
    v === 'high' ||
    v === 'review pending' ||
    v === 'mitigating' ||
    v === 'monitoring'
  ) {
    return 'warning';
  }
  if (v === 'active' || v === 'in progress' || v === 'open' || v === 'running') {
    return 'info';
  }
  if (v === 'in review' || v === 'scheduled (demo)') {
    return 'orange';
  }
  return 'neutral';
}
