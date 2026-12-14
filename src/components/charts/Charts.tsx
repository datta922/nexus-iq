import { useId } from 'react';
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
    <div className="rounded-lg border border-[#E5E8ED] dark:border-[#30394B] bg-white/95 dark:bg-[#1B212C]/95 backdrop-blur-xs shadow-lg px-3.5 py-2.5 text-xs min-w-[156px]">
      {label && (
        <div className="font-semibold text-[#252A34] dark:text-[#F1F4F9] pb-1.5 mb-1.5 border-b border-[#E5E8ED] dark:border-[#262E3D]">
          {label}
        </div>
      )}
      <div className="space-y-1.5">
        {payload.map((entry, idx) => (
          <div key={`${entry.dataKey}-${idx}`} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[#697386] dark:text-[#A6B0C2]">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: entry.color || CHART_COLORS.orange }}
              />
              <span>{entry.name}</span>
            </span>
            <span className="font-mono font-semibold text-[#252A34] dark:text-[#F1F4F9] tabular-nums">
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
  const gridColor = isDark ? '#262E3D' : '#EAEDF2';
  const tickColor = isDark ? '#9299A5' : '#697386';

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
            tick={{ fontSize: 11, fill: tickColor }}
            axisLine={{ stroke: gridColor }}
            tickLine={false}
            tickMargin={10}
            height={32}
            padding={{ left: 10, right: 10 }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: tickColor }}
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
            formatter={(value) => <span className="text-[#697386] dark:text-[#A6B0C2]">{value}</span>}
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
              activeDot={{ r: 5, fill: s.color, stroke: isDark ? '#161B24' : '#FFFFFF', strokeWidth: 2 }}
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
  const gridColor = isDark ? '#262E3D' : '#EAEDF2';
  const tickColor = isDark ? '#9299A5' : '#697386';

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
                <stop offset="5%" stopColor={s.color} stopOpacity={0.28} />
                <stop offset="95%" stopColor={s.color} stopOpacity={0.01} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey={xKey}
            tick={{ fontSize: 11, fill: tickColor }}
            axisLine={{ stroke: gridColor }}
            tickLine={false}
            tickMargin={10}
            height={32}
            padding={{ left: 10, right: 10 }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: tickColor }}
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
            formatter={(value) => <span className="text-[#697386] dark:text-[#A6B0C2]">{value}</span>}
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
              activeDot={{ r: 5, fill: s.color, stroke: isDark ? '#161B24' : '#FFFFFF', strokeWidth: 2 }}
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
  const gridColor = isDark ? '#262E3D' : '#EAEDF2';
  const tickColor = isDark ? '#9299A5' : '#697386';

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
            tick={{ fontSize: 11, fill: tickColor }}
            axisLine={{ stroke: gridColor }}
            tickLine={false}
            tickMargin={10}
            height={32}
          />
          <YAxis
            tick={{ fontSize: 11, fill: tickColor }}
            axisLine={false}
            tickLine={false}
            tickMargin={8}
            unit={unit}
            width={unit ? 54 : 42}
          />
          <Tooltip
            cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(32,36,45,0.04)' }}
            content={<CustomChartTooltip unit={unit} />}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: '12px', paddingTop: '14px', color: tickColor }}
            formatter={(value) => <span className="text-[#697386] dark:text-[#A6B0C2]">{value}</span>}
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
              stroke={isDark ? '#161B24' : '#FFFFFF'}
              strokeWidth={2}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomChartTooltip unit={unit} />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[10px] uppercase tracking-wider text-[#9299A5] font-medium">
            {centerLabel}
          </span>
          <span className="font-display text-lg font-bold text-[#252A34] dark:text-[#F1F4F9] tabular-nums leading-tight">
            {total}
          </span>
        </div>
      </div>

      {/* Separated structured legend below donut ring */}
      <div className="pt-3 border-t border-[#EAEDF2] dark:border-[#242C3A] grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
        {data.map((entry) => (
          <div key={entry.name} className="flex items-center justify-between gap-2 min-w-0">
            <span className="flex items-center gap-1.5 text-[#697386] dark:text-[#A6B0C2] truncate">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: entry.color }}
              />
              <span className="truncate">{entry.name}</span>
            </span>
            <span className="font-mono font-semibold text-[#252A34] dark:text-[#F1F4F9] tabular-nums shrink-0">
              {entry.value}
              {unit}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Sparkline({
  data,
  color = CHART_COLORS.orange,
}: {
  data: number[];
  color?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const mapped = data.map((v, idx) => ({ idx, v }));
  return (
    <div className="w-[72px] h-9 shrink-0 overflow-hidden">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={mapped} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
          <defs>
            <linearGradient id={`nxSpark-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.28} />
              <stop offset="95%" stopColor={color} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="v"
            stroke={color}
            strokeWidth={2}
            fill={`url(#nxSpark-${uid})`}
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
