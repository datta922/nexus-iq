import { ArrowDownRight, ArrowUpRight, Info } from 'lucide-react';
import { Card } from './Card';
import { Sparkline } from '@/src/components/charts/Charts';
import { CHART_COLORS } from '@/src/lib/constants';
import { cn } from '@/src/lib/utils';

interface MetricCardProps {
  label: string;
  value: string | number;
  unit?: string;
  deltaText: string;
  previousPeriodText?: string;
  trendDirection: 'up' | 'down' | 'neutral';
  /** Whether the trend direction is favorable for this metric */
  trendIsGood?: boolean;
  sparkline?: number[];
  tooltip?: string;
  onClick?: () => void;
}

export function MetricCard({
  label,
  value,
  unit,
  deltaText,
  previousPeriodText,
  trendDirection,
  trendIsGood = true,
  sparkline,
  tooltip,
  onClick,
}: MetricCardProps) {
  const trendColor =
    trendDirection === 'neutral'
      ? 'text-[#697386] dark:text-[#A6B0C2]'
      : trendIsGood
      ? 'text-[#159B68] dark:text-[#34D399]'
      : 'text-[#D9534F] dark:text-[#F87171]';

  const sparkColor =
    trendDirection === 'neutral'
      ? CHART_COLORS.slate
      : trendIsGood
      ? CHART_COLORS.success
      : CHART_COLORS.orange;

  return (
    <Card
      padding="sm"
      interactive={Boolean(onClick)}
      onClick={onClick}
      className="flex flex-col justify-between gap-3.5 p-4 sm:p-5"
    >
      {/* Header Label Row */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#EAEDF2] dark:border-[#242C3A]">
        <span className="text-[12px] font-semibold text-[#697386] dark:text-[#A6B0C2] leading-snug truncate">
          {label}
        </span>
        {tooltip && (
          <span
            title={tooltip}
            aria-label={tooltip}
            className="w-5 h-5 rounded-md bg-[#F2F4F8] dark:bg-[#232B3A] border border-[#E2E6EE] dark:border-[#344056] text-[#5B6475] dark:text-[#B8C2D4] hover:text-[#E87524] dark:hover:text-[#FB923C] inline-flex items-center justify-center shrink-0 transition-colors"
          >
            <Info className="w-3 h-3" />
          </span>
        )}
      </div>

      {/* Primary Value + Sparkline Row */}
      <div className="flex items-center justify-between gap-3 min-w-0">
        <div className="flex items-baseline gap-1.5 min-w-0">
          <span className="font-display text-[24px] xl:text-[26px] leading-none font-bold text-[#252A34] dark:text-[#F1F4F9] tabular-nums">
            {value}
          </span>
          {unit && (
            <span className="text-[11px] font-medium text-[#697386] dark:text-[#9299A5] whitespace-nowrap">
              {unit}
            </span>
          )}
        </div>

        {sparkline && sparkline.length > 1 && <Sparkline data={sparkline} color={sparkColor} />}
      </div>

      {/* Footer Delta Row */}
      <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
        <span className={cn('inline-flex items-center gap-0.5 font-semibold tabular-nums shrink-0', trendColor)}>
          {trendDirection === 'up' && <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />}
          {trendDirection === 'down' && <ArrowDownRight className="w-3.5 h-3.5 shrink-0" />}
          {deltaText}
        </span>
        {previousPeriodText && (
          <span className="text-[#9299A5] truncate text-right">{previousPeriodText}</span>
        )}
      </div>
    </Card>
  );
}
