import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  Bot,
  ChevronRight,
  FolderKanban,
  GitPullRequest,
  HelpCircle,
  LogOut,
  Menu,
  Search,
  Settings,
  Sliders,
  User as UserIcon,
  FileBarChart,
} from 'lucide-react';
import { useAuth } from '@/src/context/AuthContext';
import { useNotifications } from '@/src/context/NotificationContext';
import { useWorkspace } from '@/src/context/WorkspaceContext';
import { engineeringService } from '@/src/services/engineeringService';
import { cn, formatRelativeTime } from '@/src/lib/utils';
import { Dialog } from '@/src/components/ui/Dialog';
import { SearchInput } from '@/src/components/ui/Input';
import { ThemeToggle } from '@/src/components/ui/ThemeToggle';

const ROUTE_LABELS: Record<string, string> = {
  dashboard: 'Engineering Overview',
  projects: 'Projects',
  delivery: 'Delivery Intelligence',
  sprints: 'Sprint Intelligence',
  'pull-requests': 'Pull Request Intelligence',
  quality: 'Code Quality Intelligence',
  cicd: 'CI/CD Intelligence',
  teams: 'Engineering Teams',
  risks: 'Engineering Risk Center',
  copilot: 'Engineering Copilot',
  reports: 'Engineering Reports',
  integrations: 'Integrations',
  settings: 'Settings',
};

interface TopbarProps {
  onOpenMobileMenu: () => void;
  onOpenHelp: () => void;
}

export function Topbar({ onOpenMobileMenu, onOpenHelp }: TopbarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { session, logout } = useAuth();
  const { activeWorkspace, projects, reports, risks } = useWorkspace();
  const { notifications, unreadCount, markAsRead, markAllRead } = useNotifications();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [signalOpen, setSignalOpen] = useState(false);

  const segments = location.pathname.split('/').filter(Boolean);
  const pullRequests = useMemo(() => engineeringService.getPullRequests(), []);
  const activeInsights = useMemo(() => engineeringService.getInsights(), []);
  const openRisksCount = useMemo(
    () => risks.filter((r) => r.status !== 'Resolved').length,
    [risks]
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matchedProjects = projects
      .filter((p) => !q || p.name.toLowerCase().includes(q) || p.key.toLowerCase().includes(q))
      .slice(0, 4);
    const matchedPrs = pullRequests
      .filter((pr) => !q || pr.title.toLowerCase().includes(q) || pr.id.toLowerCase().includes(q))
      .slice(0, 4);
    const matchedReports = reports
      .filter((r) => !q || r.name.toLowerCase().includes(q) || r.category.toLowerCase().includes(q))
      .slice(0, 4);
    return { matchedProjects, matchedPrs, matchedReports };
  }, [searchQuery, projects, pullRequests, reports]);

  const breadcrumbLabel = (seg: string, index: number) => {
    if (ROUTE_LABELS[seg]) return ROUTE_LABELS[seg];
    if (index === 1 && segments[0] === 'projects') {
      return projects.find((p) => p.id === seg)?.name || seg;
    }
    if (index === 1 && segments[0] === 'reports') {
      return reports.find((r) => r.id === seg)?.name || seg;
    }
    if (index === 1 && segments[0] === 'teams') {
      return engineeringService.getTeamById(seg)?.name || seg;
    }
    return seg;
  };

  return (
    <>
      <header className="h-16 px-4 sm:px-6 bg-white/90 dark:bg-[#0B0F1A]/85 backdrop-blur-md border-b border-[#E3E7EF] dark:border-white/10 flex items-center justify-between gap-4 sticky top-0 z-30 no-print">
        {/* Left: Mobile menu + Breadcrumbs */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={onOpenMobileMenu}
            className="md:hidden p-2 rounded-lg text-[#4B5565] dark:text-[#CBD5E1] hover:bg-[#F1F4F9] dark:hover:bg-[#151C2F] active:scale-[0.98] cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs min-w-0">
            <span className="hidden sm:inline text-[#8A93A4] dark:text-[#707D94] truncate max-w-[160px]">
              {activeWorkspace.name}
            </span>
            {segments.map((seg, idx) => {
              const path = '/' + segments.slice(0, idx + 1).join('/');
              const isLast = idx === segments.length - 1;
              return (
                <div key={path} className="flex items-center gap-1.5 min-w-0">
                  <ChevronRight className="w-3.5 h-3.5 text-[#8A93A4] dark:text-[#707D94] hidden sm:block shrink-0" />
                  {isLast ? (
                    <span className="font-semibold text-[#1D222B] dark:text-[#F1F5F9] truncate max-w-[200px]">
                      {breadcrumbLabel(seg, idx)}
                    </span>
                  ) : (
                    <Link
                      to={path}
                      className="text-[#5E687B] dark:text-[#A1ADC2] hover:text-[#1D222B] dark:hover:text-white truncate max-w-[150px]"
                    >
                      {breadcrumbLabel(seg, idx)}
                    </Link>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Right: AI Signal Engine, Global Search, Theme, Notifications, Help, Profile */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Live Pulsing AI Signal Engine Status Indicator */}
          <div className="relative hidden lg:block">
            <button
              type="button"
              onClick={() => {
                setSignalOpen((o) => !o);
                setNotifOpen(false);
                setProfileOpen(false);
              }}
              className="h-9 px-3 rounded-lg border border-[#E3E7EF] dark:border-white/10 bg-[#F9FAFC] dark:bg-[#0E1320] hover:border-[#CFD5DF] dark:hover:border-white/20 flex items-center gap-2 text-xs transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#159B68] dark:bg-[#22C58B] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#159B68] dark:bg-[#22C58B]" />
              </span>
              <span className="font-medium text-[#1D222B] dark:text-[#F1F5F9]">
                AI Signal Engine Active
              </span>
              <span className="font-mono text-[11px] text-[#8A93A4] dark:text-[#707D94] tabular-nums">
                {activeInsights.length} signals
              </span>
            </button>

            {signalOpen && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-[#0E1320] border border-[#E3E7EF] dark:border-white/15 rounded-xl shadow-2xl z-40 p-3.5 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#E3E7EF] dark:border-white/10">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1D222B] dark:text-[#F1F5F9]">
                    <Activity className="w-3.5 h-3.5 text-[#159B68] dark:text-[#22C58B]" />
                    <span>Signal Engine Telemetry</span>
                  </div>
                  <span className="font-mono text-[11px] text-[#159B68] dark:text-[#22C58B] tabular-nums">
                    {openRisksCount} open risks
                  </span>
                </div>
                <div className="space-y-2 text-xs">
                  {activeInsights.slice(0, 3).map((ins) => (
                    <button
                      key={ins.id}
                      type="button"
                      onClick={() => {
                        setSignalOpen(false);
                        navigate(ins.targetRoute);
                      }}
                      className="w-full text-left p-2.5 rounded-lg bg-[#F9FAFC] dark:bg-[#151C2F] hover:bg-[#F1F4F9] dark:hover:bg-[#1B253D] border border-[#E3E7EF] dark:border-white/10 transition-colors cursor-pointer space-y-0.5"
                    >
                      <div className="font-semibold text-[#1D222B] dark:text-[#F1F5F9] line-clamp-1">
                        {ins.title}
                      </div>
                      <div className="font-mono text-[11px] text-[#5E687B] dark:text-[#A1ADC2] tabular-nums">
                        {ins.supportingMetric}
                      </div>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSignalOpen(false);
                    navigate('/copilot');
                  }}
                  className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#FFF3E9] dark:bg-[#151C2F] text-[#C25811] dark:text-[#F48638] text-xs font-medium hover:brightness-95 transition-all active:scale-[0.98] cursor-pointer"
                >
                  <Bot className="w-3.5 h-3.5" />
                  <span>Ask Engineering Copilot</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="h-9 px-3 rounded-lg border border-[#E3E7EF] dark:border-white/10 bg-[#F9FAFC] dark:bg-[#0E1320] text-xs text-[#5E687B] dark:text-[#A1ADC2] hover:border-[#CFD5DF] dark:hover:border-white/20 flex items-center gap-2 transition-all duration-150 active:scale-[0.98] cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-[#555F70] dark:text-[#B4BED0]" />
            <span className="hidden xl:inline">Search projects, PRs, reports...</span>
            <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-white dark:bg-[#151C2F] border border-[#E3E7EF] dark:border-white/10 rounded">
              ⌘K
            </kbd>
          </button>

          <ThemeToggle />

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              aria-label="Notifications"
              onClick={() => {
                setNotifOpen((o) => !o);
                setProfileOpen(false);
                setSignalOpen(false);
              }}
              className="relative p-2 rounded-lg border border-transparent hover:border-[#E3E7EF] dark:hover:border-white/15 text-[#4B5565] dark:text-[#CBD5E1] hover:bg-[#F1F4F9] dark:hover:bg-[#151C2F] hover:text-[#1D222B] dark:hover:text-white active:scale-[0.98] cursor-pointer transition-all duration-150"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#E87524] text-white font-mono text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white dark:bg-[#0E1320] border border-[#E3E7EF] dark:border-white/15 rounded-xl shadow-2xl z-40 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-[#E3E7EF] dark:border-white/10">
                  <span className="text-xs font-semibold text-[#1D222B] dark:text-[#F1F5F9] tabular-nums">
                    Notifications ({unreadCount} unread)
                  </span>
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-xs text-[#E87524] hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-[#E3E7EF] dark:divide-white/10">
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        markAsRead(n.id);
                        setNotifOpen(false);
                        navigate(n.link);
                      }}
                      className={cn(
                        'w-full text-left px-4 py-3 hover:bg-[#F9FAFC] dark:hover:bg-[#151C2F] transition-colors cursor-pointer',
                        !n.read && 'bg-[#FFF3E9]/50 dark:bg-[#151C2F]/60'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#8A93A4] mb-0.5">
                        <span className="font-medium text-[#E87524]">{n.category}</span>
                        <span className="font-mono tabular-nums">{formatRelativeTime(n.timestamp)}</span>
                      </div>
                      <p className="text-xs font-medium text-[#1D222B] dark:text-[#F1F5F9]">{n.title}</p>
                      <p className="text-xs text-[#5E687B] dark:text-[#A1ADC2] mt-0.5 line-clamp-2">
                        {n.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Help */}
          <button
            type="button"
            aria-label="Help and documentation"
            onClick={onOpenHelp}
            className="p-2 rounded-lg border border-transparent hover:border-[#E3E7EF] dark:hover:border-white/15 text-[#4B5565] dark:text-[#CBD5E1] hover:bg-[#F1F4F9] dark:hover:bg-[#151C2F] hover:text-[#1D222B] dark:hover:text-white active:scale-[0.98] cursor-pointer transition-all duration-150"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          {/* Profile Menu */}
          <div className="relative">
            <button
              type="button"
              aria-label="Account menu"
              onClick={() => {
                setProfileOpen((o) => !o);
                setNotifOpen(false);
                setSignalOpen(false);
              }}
              className="flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-lg hover:bg-[#F1F4F9] dark:hover:bg-[#151C2F] active:scale-[0.98] transition-all duration-150 cursor-pointer"
            >
              <span className="w-7 h-7 rounded-full bg-[#20242D] dark:bg-[#E87524] text-white font-mono text-xs font-semibold flex items-center justify-center">
                {session?.user.avatar || 'EV'}
              </span>
              <span className="hidden lg:block text-left">
                <span className="block text-xs font-medium text-[#1D222B] dark:text-[#F1F5F9] leading-tight">
                  {session?.user.name}
                </span>
              </span>
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-[#0E1320] border border-[#E3E7EF] dark:border-white/15 rounded-xl shadow-2xl z-40 p-1.5">
                <div className="px-3 py-2 border-b border-[#E3E7EF] dark:border-white/10 mb-1">
                  <p className="text-xs font-semibold text-[#1D222B] dark:text-[#F1F5F9] truncate">
                    {session?.user.name}
                  </p>
                  <p className="text-[11px] font-mono text-[#5E687B] dark:text-[#8B97AE] truncate">
                    {session?.user.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/settings?tab=profile');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[#1D222B] dark:text-[#E2E8F0] rounded-lg hover:bg-[#F1F4F9] dark:hover:bg-[#151C2F] cursor-pointer"
                >
                  <UserIcon className="w-3.5 h-3.5 text-[#555F70] dark:text-[#B4BED0]" />
                  <span>Profile</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/settings?tab=preferences');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[#1D222B] dark:text-[#E2E8F0] rounded-lg hover:bg-[#F1F4F9] dark:hover:bg-[#151C2F] cursor-pointer"
                >
                  <Sliders className="w-3.5 h-3.5 text-[#555F70] dark:text-[#B4BED0]" />
                  <span>Preferences</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/settings');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[#1D222B] dark:text-[#E2E8F0] rounded-lg hover:bg-[#F1F4F9] dark:hover:bg-[#151C2F] cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5 text-[#555F70] dark:text-[#B4BED0]" />
                  <span>Settings</span>
                </button>
                <div className="my-1 border-t border-[#E3E7EF] dark:border-white/10" />
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    logout();
                    navigate('/login');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[#D9534F] rounded-lg hover:bg-[#FEF2F2] dark:hover:bg-[#311A1B] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Global Search Dialog */}
      <Dialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Search NexusIQ"
        description="Jump directly to demo projects, pull requests, and engineering reports."
        size="lg"
      >
        <div className="space-y-4">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Filter by project key, PR title, or report name..."
          />

          <div className="space-y-4">
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#8A93A4] mb-1.5">
                Projects
              </h3>
              {searchResults.matchedProjects.length === 0 ? (
                <p className="text-xs text-[#5E687B]">No matching projects.</p>
              ) : (
                <div className="space-y-1">
                  {searchResults.matchedProjects.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate(`/projects/${p.id}`);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left hover:bg-[#F1F4F9] dark:hover:bg-[#151C2F] cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 text-[13px] font-medium text-[#1D222B] dark:text-[#F1F5F9]">
                        <FolderKanban className="w-4 h-4 text-[#E87524]" />
                        <span>{p.name}</span>
                      </span>
                      <span className="text-xs font-mono text-[#8A93A4]">{p.key}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#8A93A4] mb-1.5">
                Pull Requests
              </h3>
              {searchResults.matchedPrs.length === 0 ? (
                <p className="text-xs text-[#5E687B]">No matching pull requests.</p>
              ) : (
                <div className="space-y-1">
                  {searchResults.matchedPrs.map((pr) => (
                    <button
                      key={pr.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate(`/pull-requests?pr=${pr.id}`);
                      }}
                      className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-left hover:bg-[#F1F4F9] dark:hover:bg-[#151C2F] cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 text-[13px] text-[#1D222B] dark:text-[#F1F5F9] min-w-0">
                        <GitPullRequest className="w-4 h-4 text-[#3985D6] shrink-0" />
                        <span className="truncate">{pr.title}</span>
                      </span>
                      <span className="text-xs font-mono text-[#8A93A4] shrink-0">{pr.id}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#8A93A4] mb-1.5">
                Reports
              </h3>
              {searchResults.matchedReports.length === 0 ? (
                <p className="text-xs text-[#5E687B]">No matching reports.</p>
              ) : (
                <div className="space-y-1">
                  {searchResults.matchedReports.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate(`/reports/${r.id}`);
                      }}
                      className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-left hover:bg-[#F1F4F9] dark:hover:bg-[#151C2F] cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 text-[13px] text-[#1D222B] dark:text-[#F1F5F9] min-w-0">
                        <FileBarChart className="w-4 h-4 text-[#159B68] shrink-0" />
                        <span className="truncate">{r.name}</span>
                      </span>
                      <span className="text-xs text-[#8A93A4] shrink-0">{r.category}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </Dialog>
    </>
  );
}
