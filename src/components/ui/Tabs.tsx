import { cn } from '@/src/lib/utils';

export interface TabItem {
  id: string;
  label: string;
  count?: number;
}

interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  variant?: 'underline' | 'segmented';
  className?: string;
}

export function Tabs({ tabs, activeTab, onChange, variant = 'underline', className }: TabsProps) {
  if (variant === 'segmented') {
    return (
      <div
        role="tablist"
        className={cn(
          'inline-flex items-center gap-1 p-1 rounded-lg bg-[#F5F6F8] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D] overflow-x-auto max-w-full',
          className
        )}
      >
        {tabs.map((tab) => {
          const active = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(tab.id)}
              className={cn(
                'px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer',
                active
                  ? 'bg-white dark:bg-[#161B24] text-[#252A34] dark:text-[#F1F4F9] shadow-xs'
                  : 'text-[#697386] dark:text-[#A6B0C2] hover:text-[#252A34] dark:hover:text-[#F1F4F9]'
              )}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span className="ml-1.5 text-[11px] text-[#9299A5] tabular-nums">{tab.count}</span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      className={cn(
        'flex items-center gap-5 border-b border-[#E5E8ED] dark:border-[#262E3D] overflow-x-auto',
        className
      )}
    >
      {tabs.map((tab) => {
        const active = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={cn(
              'relative py-2.5 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer',
              active
                ? 'text-[#E87524]'
                : 'text-[#697386] dark:text-[#A6B0C2] hover:text-[#252A34] dark:hover:text-[#F1F4F9]'
            )}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className="ml-1.5 text-xs text-[#9299A5] tabular-nums">{tab.count}</span>
            )}
            {active && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E87524] rounded-t" />
            )}
          </button>
        );
      })}
    </div>
  );
}
