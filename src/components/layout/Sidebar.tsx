import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  Bot,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  GitPullRequest,
  LayoutDashboard,
  Plug,
  Settings,
  ShieldCheck,
  Timer,
  Users,
  Workflow,
  X,
} from 'lucide-react';
import { NexusLogo } from '@/src/components/ui/NexusLogo';
import { useAuth } from '@/src/context/AuthContext';
import { useWorkspace } from '@/src/context/WorkspaceContext';
import { cn } from '@/src/lib/utils';

interface NavSection {
  title: string;
  items: Array<{
    label: string;
    to: string;
    icon: React.ComponentType<{ className?: string }>;
  }>;
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: 'Overview',
    items: [{ label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard }],
  },
  {
    title: 'Engineering',
    items: [
      { label: 'Projects', to: '/projects', icon: FolderKanban },
      { label: 'Delivery', to: '/delivery', icon: Activity },
      { label: 'Sprints', to: '/sprints', icon: Timer },
      { label: 'Pull Requests', to: '/pull-requests', icon: GitPullRequest },
      { label: 'Code Quality', to: '/quality', icon: ShieldCheck },
      { label: 'CI/CD', to: '/cicd', icon: Workflow },
    ],
  },
  {
    title: 'Organization',
    items: [
      { label: 'Teams', to: '/teams', icon: Users },
      { label: 'Risks', to: '/risks', icon: AlertTriangle },
    ],
  },
  {
    title: 'Intelligence',
    items: [
      { label: 'Engineering Copilot', to: '/copilot', icon: Bot },
      { label: 'Reports', to: '/reports', icon: BarChart3 },
    ],
  },
  {
    title: 'Configuration',
    items: [
      { label: 'Integrations', to: '/integrations', icon: Plug },
      { label: 'Settings', to: '/settings', icon: Settings },
    ],
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenHelp: () => void;
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onOpenHelp,
}: SidebarProps) {
  const { session } = useAuth();
  const { workspaces, activeWorkspace, switchWorkspace } = useWorkspace();
  const [wsOpen, setWsOpen] = useState(false);
  const navigate = useNavigate();

  const workspaceInitials = activeWorkspace.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const content = (isMobile: boolean) => {
    const isCollapsed = !isMobile && collapsed;

    return (
      <div className="flex flex-col h-full bg-white dark:bg-[#161B24] border-r border-[#E5E8ED] dark:border-[#262E3D]">
        {/* Brand Header */}
        <div
          className={cn(
            'h-16 flex items-center border-b border-[#E5E8ED] dark:border-[#262E3D] shrink-0',
            isCollapsed ? 'px-2 justify-center' : 'px-4 justify-between'
          )}
        >
          <button
            type="button"
            onClick={() => {
              navigate('/dashboard');
              if (isMobile) onCloseMobile();
            }}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E87524]/40 rounded-md cursor-pointer"
          >
            <NexusLogo collapsed={isCollapsed} />
          </button>
          {isMobile && (
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={onCloseMobile}
              className="p-1.5 rounded-md text-[#555F70] dark:text-[#B4BED0] hover:text-[#252A34] dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Workspace Switcher */}
        <div className="px-3 pt-3 pb-2 relative shrink-0">
          <button
            type="button"
            onClick={() => setWsOpen((o) => !o)}
            aria-expanded={wsOpen}
            title={activeWorkspace.name}
            className={cn(
              'w-full flex items-center gap-2.5 p-2 rounded-lg border border-[#E5E8ED] dark:border-[#262E3D] bg-[#F9FAFB] dark:bg-[#1C222D] hover:border-[#CFD5DF] dark:hover:border-[#39455A] transition-colors cursor-pointer',
              isCollapsed && 'justify-center px-1'
            )}
          >
            <span className="w-7 h-7 rounded-md bg-[#20242D] text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
              {workspaceInitials || 'NX'}
            </span>
            {!isCollapsed && (
              <>
                <span className="flex-1 text-left min-w-0">
                  <span className="block text-xs font-semibold text-[#252A34] dark:text-[#F1F4F9] truncate">
                    {activeWorkspace.name}
                  </span>
                  <span className="block text-[11px] text-[#697386] dark:text-[#9299A5] truncate">
                    Enterprise Demo
                  </span>
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#9299A5] shrink-0" />
              </>
            )}
          </button>

          {wsOpen && (
            <div className="absolute left-3 right-3 top-full mt-1 z-30 bg-white dark:bg-[#161B24] border border-[#E5E8ED] dark:border-[#262E3D] rounded-lg shadow-lg p-1.5 space-y-0.5 min-w-[210px]">
              <div className="px-2 py-1 text-[11px] font-medium text-[#9299A5]">Switch Workspace</div>
              {workspaces.map((ws) => {
                const selected = ws.id === activeWorkspace.id;
                return (
                  <button
                    key={ws.id}
                    type="button"
                    onClick={() => {
                      switchWorkspace(ws.id);
                      setWsOpen(false);
                    }}
                    className={cn(
                      'w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-md text-left text-xs transition-colors cursor-pointer',
                      selected
                        ? 'bg-[#FFF3E9] dark:bg-[#312015] text-[#C25811] dark:text-[#FB923C] font-medium'
                        : 'text-[#252A34] dark:text-[#E2E8F0] hover:bg-[#F5F6F8] dark:hover:bg-[#1C222D]'
                    )}
                  >
                    <span className="truncate">{ws.name}</span>
                    {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Navigation Links */}
        <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-2 space-y-4">
          {NAV_SECTIONS.map((section) => (
            <div key={section.title} className="space-y-1">
              {!isCollapsed && (
                <div className="px-2.5 text-[10px] font-semibold uppercase tracking-wider text-[#9299A5]">
                  {section.title}
                </div>
              )}
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        onClick={() => {
                          if (isMobile) onCloseMobile();
                        }}
                        title={isCollapsed ? item.label : undefined}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E87524]/40',
                            isCollapsed && 'justify-center px-2',
                            isActive
                              ? 'bg-[#FFF3E9] dark:bg-[#312015] text-[#C25811] dark:text-[#FB923C]'
                              : 'text-[#4B5565] dark:text-[#B4BED0] hover:bg-[#F5F6F8] dark:hover:bg-[#1C222D] hover:text-[#252A34] dark:hover:text-[#F1F4F9]'
                          )
                        }
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        {!isCollapsed && <span className="truncate">{item.label}</span>}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Bottom Controls */}
        <div className="p-3 border-t border-[#E5E8ED] dark:border-[#262E3D] space-y-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              onOpenHelp();
              if (isMobile) onCloseMobile();
            }}
            title="Help and documentation"
            className={cn(
              'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-[#4B5565] dark:text-[#B4BED0] hover:bg-[#F5F6F8] dark:hover:bg-[#1C222D] hover:text-[#252A34] dark:hover:text-[#F1F4F9] transition-colors cursor-pointer',
              isCollapsed && 'justify-center px-2'
            )}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            {!isCollapsed && <span className="truncate">Help & Docs</span>}
          </button>

          <button
            type="button"
            onClick={() => {
              navigate('/settings');
              if (isMobile) onCloseMobile();
            }}
            title={session?.user.name || 'Profile'}
            className={cn(
              'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-[#F5F6F8] dark:hover:bg-[#1C222D] transition-colors cursor-pointer',
              isCollapsed && 'justify-center px-2'
            )}
          >
            <span className="w-6 h-6 rounded-full bg-[#E87524] text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
              {session?.user.avatar || 'EV'}
            </span>
            {!isCollapsed && (
              <span className="text-left min-w-0 flex-1">
                <span className="block text-xs font-medium text-[#252A34] dark:text-[#F1F4F9] truncate">
                  {session?.user.name}
                </span>
                <span className="block text-[11px] text-[#9299A5] truncate">
                  {session?.user.role}
                </span>
              </span>
            )}
          </button>

          {!isMobile && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className={cn(
                'w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs text-[#697386] dark:text-[#A6B0C2] hover:bg-[#F5F6F8] dark:hover:bg-[#1C222D] transition-colors cursor-pointer',
                isCollapsed && 'justify-center px-2'
              )}
            >
              {isCollapsed ? (
                <ChevronRight className="w-4 h-4 shrink-0" />
              ) : (
                <>
                  <ChevronLeft className="w-4 h-4 shrink-0" />
                  <span>Collapse sidebar</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop / Tablet Persistent Sidebar */}
      <aside
        className={cn(
          'hidden md:block shrink-0 h-screen sticky top-0 transition-[width] duration-200',
          collapsed ? 'w-[72px]' : 'w-[250px]'
        )}
      >
        {content(false)}
      </aside>

      {/* Mobile Off-Canvas Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex bg-[#20242D]/50"
          onClick={onCloseMobile}
        >
          <aside className="w-[260px] h-full" onClick={(e) => e.stopPropagation()}>
            {content(true)}
          </aside>
        </div>
      )}
    </>
  );
}
