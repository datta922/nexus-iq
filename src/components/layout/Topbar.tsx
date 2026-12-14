import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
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
  const { activeWorkspace, projects, reports } = useWorkspace();
  const { notifications, unreadCount, markAsRead, markAllRead } = useNotifications();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const segments = location.pathname.split('/').filter(Boolean);
  const pullRequests = useMemo(() => engineeringService.getPullRequests(), []);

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
      <header className="h-16 px-4 sm:px-6 bg-white dark:bg-[#161B24] border-b border-[#E5E8ED] dark:border-[#262E3D] flex items-center justify-between gap-4 sticky top-0 z-30 no-print">
        {/* Left: Mobile menu + Breadcrumbs */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={onOpenMobileMenu}
            className="md:hidden p-2 rounded-lg text-[#4B5565] dark:text-[#CBD5E1] hover:bg-[#F5F6F8] dark:hover:bg-[#1C222D] cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs min-w-0">
            <span className="hidden sm:inline text-[#9299A5] truncate max-w-[160px]">
              {activeWorkspace.name}
            </span>
            {segments.map((seg, idx) => {
              const path = '/' + segments.slice(0, idx + 1).join('/');
              const isLast = idx === segments.length - 1;
              return (
                <div key={path} className="flex items-center gap-1.5 min-w-0">
                  <ChevronRight className="w-3.5 h-3.5 text-[#9299A5] hidden sm:block shrink-0" />
                  {isLast ? (
                    <span className="font-semibold text-[#252A34] dark:text-[#F1F4F9] truncate max-w-[200px]">
                      {breadcrumbLabel(seg, idx)}
                    </span>
                  ) : (
                    <Link
                      to={path}
                      className="text-[#697386] dark:text-[#A6B0C2] hover:text-[#252A34] dark:hover:text-white truncate max-w-[150px]"
                    >
                      {breadcrumbLabel(seg, idx)}
                    </Link>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Right: Global Search, Notifications, Help, Profile */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="h-9 px-3 rounded-lg border border-[#E5E8ED] dark:border-[#262E3D] bg-[#F9FAFB] dark:bg-[#1C222D] text-xs text-[#697386] dark:text-[#A6B0C2] hover:border-[#CFD5DF] dark:hover:border-[#39455A] flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-[#555F70] dark:text-[#B4BED0]" />
            <span className="hidden sm:inline">Search projects, PRs, reports...</span>
            <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-white dark:bg-[#161B24] border border-[#E5E8ED] dark:border-[#262E3D] rounded">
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
              }}
              className="relative p-2 rounded-lg border border-transparent hover:border-[#E5E8ED] dark:hover:border-[#2C3546] text-[#4B5565] dark:text-[#CBD5E1] hover:bg-[#F5F6F8] dark:hover:bg-[#1C222D] hover:text-[#252A34] dark:hover:text-white cursor-pointer transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#E87524] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white dark:bg-[#161B24] border border-[#E5E8ED] dark:border-[#262E3D] rounded-xl shadow-xl z-40 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-[#E5E8ED] dark:border-[#262E3D]">
                  <span className="text-xs font-semibold text-[#252A34] dark:text-[#F1F4F9]">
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
                <div className="max-h-80 overflow-y-auto divide-y divide-[#E5E8ED] dark:divide-[#262E3D]">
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
                        'w-full text-left px-4 py-3 hover:bg-[#F9FAFB] dark:hover:bg-[#1C222D] transition-colors cursor-pointer',
                        !n.read && 'bg-[#FFF3E9]/50 dark:bg-[#312015]/30'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#9299A5] mb-0.5">
                        <span className="font-medium text-[#E87524]">{n.category}</span>
                        <span>{formatRelativeTime(n.timestamp)}</span>
                      </div>
                      <p className="text-xs font-medium text-[#252A34] dark:text-[#F1F4F9]">{n.title}</p>
                      <p className="text-xs text-[#697386] dark:text-[#9299A5] mt-0.5 line-clamp-2">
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
            className="p-2 rounded-lg border border-transparent hover:border-[#E5E8ED] dark:hover:border-[#2C3546] text-[#4B5565] dark:text-[#CBD5E1] hover:bg-[#F5F6F8] dark:hover:bg-[#1C222D] hover:text-[#252A34] dark:hover:text-white cursor-pointer transition-colors"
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
              }}
              className="flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-lg hover:bg-[#F5F6F8] dark:hover:bg-[#1C222D] cursor-pointer"
            >
              <span className="w-7 h-7 rounded-full bg-[#20242D] text-white text-xs font-semibold flex items-center justify-center">
                {session?.user.avatar || 'EV'}
              </span>
              <span className="hidden lg:block text-left">
                <span className="block text-xs font-medium text-[#252A34] dark:text-[#F1F4F9] leading-tight">
                  {session?.user.name}
                </span>
              </span>
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-[#161B24] border border-[#E5E8ED] dark:border-[#262E3D] rounded-xl shadow-xl z-40 p-1.5">
                <div className="px-3 py-2 border-b border-[#E5E8ED] dark:border-[#262E3D] mb-1">
                  <p className="text-xs font-semibold text-[#252A34] dark:text-[#F1F4F9] truncate">
                    {session?.user.name}
                  </p>
                  <p className="text-[11px] text-[#697386] dark:text-[#9299A5] truncate">
                    {session?.user.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/settings?tab=profile');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[#252A34] dark:text-[#E2E8F0] rounded-lg hover:bg-[#F5F6F8] dark:hover:bg-[#1C222D] cursor-pointer"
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
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[#252A34] dark:text-[#E2E8F0] rounded-lg hover:bg-[#F5F6F8] dark:hover:bg-[#1C222D] cursor-pointer"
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
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[#252A34] dark:text-[#E2E8F0] rounded-lg hover:bg-[#F5F6F8] dark:hover:bg-[#1C222D] cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5 text-[#555F70] dark:text-[#B4BED0]" />
                  <span>Settings</span>
                </button>
                <div className="my-1 border-t border-[#E5E8ED] dark:border-[#262E3D]" />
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
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#9299A5] mb-1.5">
                Projects
              </h3>
              {searchResults.matchedProjects.length === 0 ? (
                <p className="text-xs text-[#697386]">No matching projects.</p>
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
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left hover:bg-[#F5F6F8] dark:hover:bg-[#1C222D] cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 text-[13px] font-medium text-[#252A34] dark:text-[#F1F4F9]">
                        <FolderKanban className="w-4 h-4 text-[#E87524]" />
                        <span>{p.name}</span>
                      </span>
                      <span className="text-xs font-mono text-[#9299A5]">{p.key}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#9299A5] mb-1.5">
                Pull Requests
              </h3>
              {searchResults.matchedPrs.length === 0 ? (
                <p className="text-xs text-[#697386]">No matching pull requests.</p>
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
                      className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-left hover:bg-[#F5F6F8] dark:hover:bg-[#1C222D] cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 text-[13px] text-[#252A34] dark:text-[#F1F4F9] min-w-0">
                        <GitPullRequest className="w-4 h-4 text-[#3985D6] shrink-0" />
                        <span className="truncate">{pr.title}</span>
                      </span>
                      <span className="text-xs font-mono text-[#9299A5] shrink-0">{pr.id}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#9299A5] mb-1.5">
                Reports
              </h3>
              {searchResults.matchedReports.length === 0 ? (
                <p className="text-xs text-[#697386]">No matching reports.</p>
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
                      className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-left hover:bg-[#F5F6F8] dark:hover:bg-[#1C222D] cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 text-[13px] text-[#252A34] dark:text-[#F1F4F9] min-w-0">
                        <FileBarChart className="w-4 h-4 text-[#159B68] shrink-0" />
                        <span className="truncate">{r.name}</span>
                      </span>
                      <span className="text-xs text-[#9299A5] shrink-0">{r.category}</span>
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
