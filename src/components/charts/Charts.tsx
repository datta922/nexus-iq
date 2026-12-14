import { useId, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CHART_COLORS } from '@/src/lib/constants';
import { EmptyState } from '@/src/components/ui/EmptyState';
import { useTheme } from '@/src/context/ThemeContext';
import { cn } from '@/src/lib/utils';

export interface SeriesConfig {
  dataKey: string;
  name: string;
  color: string;
  dashed?: boolean;
}

interface TooltipPayloadItem {
  name?: string;
  value?: string | number;
  color?: string;
  dataKey?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
  unit?: string;
}

function CustomChartTooltip({ active, payload, label, unit = '' }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl border border-[#E3E7EF] dark:border-white/15 bg-white/95 dark:bg-[#0B101D]/92 backdrop-blur-md shadow-[0_10px_28px_rgba(7,10,18,0.22)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.6)] px-3.5 py-2.5 text-xs min-w-[168px]">
      {label && (
        <div className="font-mono font-semibold text-[#1D222B] dark:text-[#F1F5F9] pb-1.5 mb-1.5 border-b border-[#E3E7EF] dark:border-white/10 tabular-nums">
          {label}
        </div>
      )}
      <div className="space-y-1.5">
        {payload.map((entry, idx) => (
          <div key={`${entry.dataKey}-${idx}`} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[#5E687B] dark:text-[#A1ADC2]">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: entry.color || CHART_COLORS.orange }}
              />
              <span>{entry.name}</span>
            </span>
            <span className="font-mono font-semibold text-[#1D222B] dark:text-[#F1F5F9] tabular-nums">
              {entry.value}
              {unit}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface ChartBaseProps<T extends object> {
  data: T[];
  xKey: string;
  series: SeriesConfig[];
  height?: number;
  unit?: string;
}

export function NexusLineChart<T extends object>({
  data,
  xKey,
  series,
  height = 260,
  unit = '',
}: ChartBaseProps<T>) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const gridColor = isDark ? 'rgba(255,255,255,0.08)' : '#EAEDF2';
  const tickColor = isDark ? '#8B97AE' : '#5E687B';

  if (!data.length) {
    return <EmptyState title="No trend data" description="Adjust filters to view trend series." />;
  }

  return (
    <div className="w-full pt-1" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 14, right: 18, left: 4, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey={xKey}
            tick={{ fontSize: 11, fill: tickColor, fontFamily: 'var(--nx-font-mono)' }}
            axisLine={{ stroke: gridColor }}
            tickLine={false}
            tickMargin={10}
            height={32}
            padding={{ left: 10, right: 10 }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: tickColor, fontFamily: 'var(--nx-font-mono)' }}
            axisLine={false}
            tickLine={false}
            tickMargin={8}
            unit={unit}
            width={unit ? 54 : 42}
          />
          <Tooltip content={<CustomChartTooltip unit={unit} />} />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: '12px', paddingTop: '14px', color: tickColor }}
            formatter={(value) => <span className="text-[#5E687B] dark:text-[#A1ADC2]">{value}</span>}
          />
          {series.map((s) => (
            <Line
              key={s.dataKey}
              type="monotone"
              dataKey={s.dataKey}
              name={s.name}
              stroke={s.color}
              strokeWidth={2.4}
              strokeDasharray={s.dashed ? '5 4' : undefined}
              dot={{ r: 3, fill: s.color, strokeWidth: 0 }}
              activeDot={{ r: 5, fill: s.color, stroke: isDark ? '#0E1320' : '#FFFFFF', strokeWidth: 2 }}
              animationDuration={450}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function NexusAreaChart<T extends object>({
  data,
  xKey,
  series,
  height = 260,
  unit = '',
}: ChartBaseProps<T>) {
  const uid = useId().replace(/:/g, '');
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const gridColor = isDark ? 'rgba(255,255,255,0.08)' : '#EAEDF2';
  const tickColor = isDark ? '#8B97AE' : '#5E687B';

  if (!data.length) {
    return <EmptyState title="No area data" description="Adjust filters to view area series." />;
  }

  return (
    <div className="w-full pt-1" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 14, right: 18, left: 4, bottom: 8 }}>
          <defs>
            {series.map((s, idx) => (
              <linearGradient key={s.dataKey} id={`nxArea-${uid}-${idx}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={s.color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={s.color} stopOpacity={0.01} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey={xKey}
            tick={{ fontSize: 11, fill: tickColor, fontFamily: 'var(--nx-font-mono)' }}
            axisLine={{ stroke: gridColor }}
            tickLine={false}
            tickMargin={10}
            height={32}
            padding={{ left: 10, right: 10 }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: tickColor, fontFamily: 'var(--nx-font-mono)' }}
            axisLine={false}
            tickLine={false}
            tickMargin={8}
            unit={unit}
            width={unit ? 54 : 42}
          />
          <Tooltip content={<CustomChartTooltip unit={unit} />} />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: '12px', paddingTop: '14px', color: tickColor }}
            formatter={(value) => <span className="text-[#5E687B] dark:text-[#A1ADC2]">{value}</span>}
          />
          {series.map((s, idx) => (
            <Area
              key={s.dataKey}
              type="monotone"
              dataKey={s.dataKey}
              name={s.name}
              stroke={s.color}
              strokeDasharray={s.dashed ? '5 4' : undefined}
              fill={`url(#nxArea-${uid}-${idx})`}
              strokeWidth={2.2}
              activeDot={{ r: 5, fill: s.color, stroke: isDark ? '#0E1320' : '#FFFFFF', strokeWidth: 2 }}
              animationDuration={450}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function NexusBarChart<T extends object>({
  data,
  xKey,
  series,
  height = 260,
  stacked = false,
  unit = '',
}: ChartBaseProps<T> & { stacked?: boolean }) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const gridColor = isDark ? 'rgba(255,255,255,0.08)' : '#EAEDF2';
  const tickColor = isDark ? '#8B97AE' : '#5E687B';

  if (!data.length) {
    return <EmptyState title="No bar data" description="Adjust filters to view distribution." />;
  }

  return (
    <div className="w-full pt-1" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 14, right: 18, left: 4, bottom: 8 }}
          barGap={5}
          barCategoryGap="24%"
        >
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey={xKey}
            tick={{ fontSize: 11, fill: tickColor, fontFamily: 'var(--nx-font-mono)' }}
            axisLine={{ stroke: gridColor }}
            tickLine={false}
            tickMargin={10}
            height={32}
          />
          <YAxis
            tick={{ fontSize: 11, fill: tickColor, fontFamily: 'var(--nx-font-mono)' }}
            axisLine={false}
            tickLine={false}
            tickMargin={8}
            unit={unit}
            width={unit ? 54 : 42}
          />
          <Tooltip
            cursor={{ fill: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(32,36,45,0.04)' }}
            content={<CustomChartTooltip unit={unit} />}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: '12px', paddingTop: '14px', color: tickColor }}
            formatter={(value) => <span className="text-[#5E687B] dark:text-[#A1ADC2]">{value}</span>}
          />
          {series.map((s, idx) => {
            const isTopStacked = stacked && idx === series.length - 1;
            const barColor =
              isDark && s.color === CHART_COLORS.charcoal ? '#5B8DEF' : s.color;
            return (
              <Bar
                key={s.dataKey}
                dataKey={s.dataKey}
                name={s.name}
                fill={barColor}
                stackId={stacked ? 'stack' : undefined}
                maxBarSize={36}
                radius={!stacked || isTopStacked ? [5, 5, 0, 0] : [0, 0, 0, 0]}
                animationDuration={450}
              />
            );
          })}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

interface DonutSlice {
  name: string;
  value: number;
  color: string;
}

export function NexusDonutChart({
  data,
  height = 250,
  centerLabel = 'Total',
  unit = '',
}: {
  data: DonutSlice[];
  height?: number;
  centerLabel?: string;
  unit?: string;
}) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const total = data.reduce((acc, d) => acc + d.value, 0);

  if (!data.length) {
    return <EmptyState title="No distribution data" description="No slices available." />;
  }

  const ringHeight = Math.max(168, height - 68);

  return (
    <div className="flex flex-col justify-between gap-3 pt-1">
      <div className="relative w-full" style={{ height: ringHeight }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={74}
              paddingAngle={3}
              cornerRadius={4}
              stroke={isDark ? '#0E1320' : '#FFFFFF'}
              strokeWidth={2}
              animationDuration={450}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomChartTooltip unit={unit} />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[10px] uppercase tracking-wider text-[#8A93A4] dark:text-[#707D94] font-medium">
            {centerLabel}
          </span>
          <span className="font-mono text-lg font-bold text-[#1D222B] dark:text-[#F1F5F9] tabular-nums leading-tight">
            {total}
          </span>
        </div>
      </div>

      {/* Separated structured legend below donut ring */}
      <div className="pt-3 border-t border-[#EAEDF2] dark:border-white/10 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
        {data.map((entry) => (
          <div key={entry.name} className="flex items-center justify-between gap-2 min-w-0">
            <span className="flex items-center gap-1.5 text-[#5E687B] dark:text-[#A1ADC2] truncate">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: entry.color }}
              />
              <span className="truncate">{entry.name}</span>
            </span>
            <span className="font-mono font-semibold text-[#1D222B] dark:text-[#F1F5F9] tabular-nums shrink-0">
              {entry.value}
              {unit}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Lightweight inline SVG trend sparkline for instant zero-lag KPI cards.
 */
export function Sparkline({
  data,
  color = CHART_COLORS.orange,
}: {
  data: number[];
  color?: string;
}) {
  const uid = useId().replace(/:/g, '');
  if (!data || data.length < 2) return null;

  const width = 76;
  const height = 34;
  const pad = 3;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data.map((v, i) => {
    const x = pad + (i / (data.length - 1)) * (width - pad * 2);
    const y = height - pad - ((v - min) / range) * (height - pad * 2);
    return { x, y };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height} L ${points[0].x.toFixed(1)} ${height} Z`;
  const lastPoint = points[points.length - 1];

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="w-[76px] h-[34px] shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`nxSpark-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0.01" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#nxSpark-${uid})`} />
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={lastPoint.x} cy={lastPoint.y} r="2.6" fill={color} />
    </svg>
  );
}

export interface InvestmentCategory {
  id: string;
  label: string;
  percentage: number;
  fte: number;
  targetPercentage: number;
  storyPoints: number;
  color: string;
  summary: string;
}

export function EngineeringInvestmentBar({
  categories,
  selectedId,
  onSelect,
}: {
  categories: InvestmentCategory[];
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const activeId = hoveredId ?? selectedId ?? categories[0]?.id;
  const active = categories.find((c) => c.id === activeId) || categories[0];

  return (
    <div className="space-y-4">
      {/* Stacked Horizontal Allocation Bar */}
      <div className="h-4 w-full rounded-full overflow-hidden flex gap-0.5 bg-[#F1F4F9] dark:bg-[#151C2F] p-0.5 border border-[#E3E7EF] dark:border-white/10">
        {categories.map((cat) => {
          const isHighlighted = active?.id === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onMouseEnter={() => setHoveredId(cat.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => onSelect?.(selectedId === cat.id ? null : cat.id)}
              aria-label={`${cat.label}: ${cat.percentage}%`}
              className={cn(
                'h-full rounded-sm transition-all duration-300 cursor-pointer relative focus-visible:outline-none',
                isHighlighted ? 'opacity-100 brightness-110' : 'opacity-75 hover:opacity-95'
              )}
              style={{
                width: `${cat.percentage}%`,
                backgroundColor: cat.color,
              }}
            />
          );
        })}
      </div>

      {/* Category Pills Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {categories.map((cat) => {
          const isActive = active?.id === cat.id;
          const delta = cat.percentage - cat.targetPercentage;
          return (
            <button
              key={cat.id}
              type="button"
              onMouseEnter={() => setHoveredId(cat.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => onSelect?.(selectedId === cat.id ? null : cat.id)}
              className={cn(
                'text-left p-3 rounded-lg border transition-all duration-150 active:scale-[0.98] cursor-pointer',
                isActive
                  ? 'bg-[#F8FAFC] dark:bg-[#151C2F] border-[#CBD5E1] dark:border-white/25 shadow-xs'
                  : 'bg-white dark:bg-[#0E1320] border-[#E3E7EF] dark:border-white/10 hover:border-[#CFD5DF] dark:hover:border-white/20'
              )}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="flex items-center gap-1.5 text-xs font-medium text-[#5E687B] dark:text-[#A1ADC2] truncate">
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span className="truncate">{cat.label}</span>
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-lg font-bold text-[#1D222B] dark:text-[#F1F5F9] tabular-nums">
                  {cat.percentage}%
                </span>
                <span
                  className={cn(
                    'font-mono text-[11px] tabular-nums font-medium',
                    delta >= 0
                      ? 'text-[#159B68] dark:text-[#34D399]'
                      : 'text-[#D99A24] dark:text-[#F5B335]'
                  )}
                >
                  {delta >= 0 ? `+${delta}%` : `${delta}%`} vs goal
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Live Hover Breakdown Callout */}
      {active && (
        <div className="p-3.5 rounded-lg bg-[#F6F8FC] dark:bg-[#151C2F] border border-[#E3E7EF] dark:border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: active.color }}
            />
            <span className="font-semibold text-[#1D222B] dark:text-[#F1F5F9] whitespace-nowrap">
              {active.label}:
            </span>
            <span className="text-[#5E687B] dark:text-[#A1ADC2] truncate">{active.summary}</span>
          </div>
          <div className="flex items-center gap-4 font-mono tabular-nums text-[11px] shrink-0">
            <span className="text-[#5E687B] dark:text-[#A1ADC2]">
              Effort:{' '}
              <strong className="text-[#1D222B] dark:text-[#F1F5F9]">
                {active.fte.toFixed(1)} FTE
              </strong>
            </span>
            <span className="text-[#5E687B] dark:text-[#A1ADC2]">
              Volume:{' '}
              <strong className="text-[#1D222B] dark:text-[#F1F5F9]">
                {active.storyPoints} pts
              </strong>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export interface SdlcStage {
  id: 'coding' | 'pickup' | 'review' | 'deploy';
  label: string;
  hours: number;
  slaHours: number;
  status: 'Healthy' | 'Elevated' | 'Bottleneck';
  color: string;
  detail: string;
  ownerHint: string;
}

export function SdlcBottleneckBar({
  stages,
  selectedStageId,
  onSelectStage,
}: {
  stages: SdlcStage[];
  selectedStageId: string | null;
  onSelectStage: (stageId: SdlcStage['id'] | null) => void;
}) {
  const [hoveredStage, setHoveredStage] = useState<SdlcStage['id'] | null>(null);
  const totalHours = stages.reduce((acc, s) => acc + s.hours, 0) || 1;
  const focusedId = hoveredStage ?? selectedStageId ?? stages.find((s) => s.status === 'Bottleneck')?.id ?? stages[0]?.id;
  const focused = stages.find((s) => s.id === focusedId) || stages[0];

  return (
    <div className="space-y-4">
      {/* Proportional Flow Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#5E687B] dark:text-[#A1ADC2]">
            Click or hover any SDLC phase to inspect latency &amp; filter risks
          </span>
          <span className="font-mono font-semibold text-[#1D222B] dark:text-[#F1F5F9] tabular-nums">
            Total End-to-End: {totalHours.toFixed(1)}h
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {stages.map((stage, idx) => {
            const sharePct = Math.round((stage.hours / totalHours) * 100);
            const isSelected = selectedStageId === stage.id;
            const isFocused = focused?.id === stage.id;
            const statusTextClass =
              stage.status === 'Bottleneck'
                ? 'text-[#D9534F] dark:text-[#F26D69]'
                : stage.status === 'Elevated'
                ? 'text-[#D99A24] dark:text-[#F5B335]'
                : 'text-[#159B68] dark:text-[#22C58B]';

            return (
              <button
                key={stage.id}
                type="button"
                onMouseEnter={() => setHoveredStage(stage.id)}
                onMouseLeave={() => setHoveredStage(null)}
                onClick={() => onSelectStage(isSelected ? null : stage.id)}
                className={cn(
                  'text-left p-3.5 rounded-xl border transition-all duration-150 active:scale-[0.98] cursor-pointer space-y-2',
                  isSelected
                    ? 'bg-[#FFF3E9]/80 dark:bg-[#151C2F] border-[#E87524] dark:border-[#F48638] ring-1 ring-[#E87524]/30'
                    : isFocused
                    ? 'bg-[#F8FAFC] dark:bg-[#151C2F] border-[#CFD5DF] dark:border-white/25'
                    : 'bg-white dark:bg-[#0E1320] border-[#E3E7EF] dark:border-white/10 hover:border-[#CFD5DF] dark:hover:border-white/20'
                )}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono text-[#8A93A4] dark:text-[#707D94] tabular-nums">
                    0{idx + 1} · {sharePct}%
                  </span>
                  <span className={cn('font-semibold', statusTextClass)}>{stage.status}</span>
                </div>

                <div className="font-semibold text-[13px] text-[#1D222B] dark:text-[#F1F5F9] truncate">
                  {stage.label}
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-xl font-bold text-[#1D222B] dark:text-[#F1F5F9] tabular-nums">
                    {stage.hours.toFixed(1)}h
                  </span>
                  <span className="font-mono text-[11px] text-[#8A93A4] dark:text-[#707D94] tabular-nums">
                    SLA ≤ {stage.slaHours}h
                  </span>
                </div>

                <div className="h-1.5 w-full rounded-full bg-[#ECEFF3] dark:bg-[#070A12] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.round((stage.hours / Math.max(stage.slaHours * 1.4, stage.hours)) * 100))}%`,
                      backgroundColor: stage.color,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Stage Diagnostic Bar */}
      {focused && (
        <div className="p-3.5 rounded-lg bg-[#F6F8FC] dark:bg-[#151C2F] border border-[#E3E7EF] dark:border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5 min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: focused.color }}
              />
              <span className="font-semibold text-[#1D222B] dark:text-[#F1F5F9]">
                {focused.label} Stage Telemetry
              </span>
              {selectedStageId && (
                <span className="font-mono text-[11px] text-[#E87524] dark:text-[#F48638]">
                  · Active Risk Filter
                </span>
              )}
            </div>
            <p className="text-[#5E687B] dark:text-[#A1ADC2]">{focused.detail}</p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="font-mono text-[11px] text-[#5E687B] dark:text-[#A1ADC2]">
              Focus: <strong className="text-[#1D222B] dark:text-[#F1F5F9]">{focused.ownerHint}</strong>
            </span>
            {selectedStageId && (
              <button
                type="button"
                onClick={() => onSelectStage(null)}
                className="text-xs font-medium text-[#E87524] hover:underline cursor-pointer whitespace-nowrap"
              >
                Clear stage filter
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
