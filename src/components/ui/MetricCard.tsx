import { ArrowDownRight, ArrowUpRight, Info } from 'lucide-react';
import { Card } from './Card';
import { CountUp } from './CountUp';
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
      ? 'text-[#5E687B] dark:text-[#A1ADC2]'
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
      spotlight
      interactive={Boolean(onClick)}
      onClick={onClick}
      className="flex flex-col justify-between gap-3.5 p-4 sm:p-5"
    >
      {/* Header Label Row */}
      <div className="relative z-10 flex items-center justify-between gap-2 pb-2.5 border-b border-[#EAEDF2] dark:border-white/10">
        <span className="text-[12px] font-semibold text-[#5E687B] dark:text-[#A1ADC2] leading-snug truncate">
          {label}
        </span>
        {tooltip && (
          <span
            title={tooltip}
            aria-label={tooltip}
            className="w-5 h-5 rounded-md bg-[#F2F4F8] dark:bg-[#151C2F] border border-[#E2E6EE] dark:border-white/10 text-[#5B6475] dark:text-[#A1ADC2] hover:text-[#E87524] dark:hover:text-[#FB923C] inline-flex items-center justify-center shrink-0 transition-colors"
          >
            <Info className="w-3 h-3" />
          </span>
        )}
      </div>

      {/* Primary Value + Sparkline Row */}
      <div className="relative z-10 flex items-center justify-between gap-3 min-w-0">
        <div className="flex items-baseline gap-1.5 min-w-0">
          <CountUp
            value={value}
            className="text-[24px] xl:text-[26px] leading-none font-bold text-[#1D222B] dark:text-[#F1F5F9]"
          />
          {unit && (
            <span className="text-[11px] font-mono font-medium text-[#5E687B] dark:text-[#8B97AE] whitespace-nowrap">
              {unit}
            </span>
          )}
        </div>

        {sparkline && sparkline.length > 1 && <Sparkline data={sparkline} color={sparkColor} />}
      </div>

      {/* Footer Delta Row */}
      <div className="relative z-10 flex items-center justify-between gap-2 pt-1 text-[11px]">
        <span className={cn('inline-flex items-center gap-0.5 font-mono font-semibold tabular-nums shrink-0', trendColor)}>
          {trendDirection === 'up' && <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />}
          {trendDirection === 'down' && <ArrowDownRight className="w-3.5 h-3.5 shrink-0" />}
          {deltaText}
        </span>
        {previousPeriodText && (
          <span className="text-[#8A93A4] dark:text-[#707D94] truncate text-right">{previousPeriodText}</span>
        )}
      </div>
    </Card>
  );
}
