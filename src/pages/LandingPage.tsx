import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  Bot,
  CheckCircle2,
  GitBranch,
  GitPullRequest,
  Kanban,
  Menu,
  ShieldCheck,
  Workflow,
  X,
} from 'lucide-react';
import { NexusLogo } from '@/src/components/ui/NexusLogo';
import { ProviderIcon } from '@/src/components/ui/ProviderIcon';
import { Button } from '@/src/components/ui/Button';
import { ThemeToggle } from '@/src/components/ui/ThemeToggle';
import { useAuth } from '@/src/context/AuthContext';
import { cn } from '@/src/lib/utils';

const CAPABILITIES = [
  {
    num: '01',
    title: 'Engineering Performance',
    description:
      'Benchmark delivery cadence, deployment throughput, and team execution health across every active initiative.',
    icon: Activity,
    badgeClass:
      'bg-[#FFF1E5] dark:bg-[#351F12] border-[#FAC9A3] dark:border-[#6F3E1E] text-[#D95B10] dark:text-[#FB923C]',
  },
  {
    num: '02',
    title: 'Delivery Intelligence',
    description:
      'Track DORA lead time, PR cycle bottlenecks, and sprint-to-production flow with correlated GitHub and Jira context.',
    icon: GitPullRequest,
    badgeClass:
      'bg-[#E6F0FF] dark:bg-[#162C4E] border-[#B4D2FF] dark:border-[#2E5894] text-[#0052CC] dark:text-[#60A5FA]',
  },
  {
    num: '03',
    title: 'Code Quality',
    description:
      'Surface SonarQube quality gates, test coverage drift, and technical debt hotspots before they impact velocity.',
    icon: ShieldCheck,
    badgeClass:
      'bg-[#E4F8F0] dark:bg-[#113126] border-[#A3E4C9] dark:border-[#22624B] text-[#0B875B] dark:text-[#34D399]',
  },
  {
    num: '04',
    title: 'CI/CD Visibility',
    description:
      'Monitor Jenkins pipeline pass rates, build duration regressions, and stage-level failure patterns in real time.',
    icon: Workflow,
    badgeClass:
      'bg-[#FEF7E0] dark:bg-[#33270F] border-[#F6DB8D] dark:border-[#664D19] text-[#B7790A] dark:text-[#FBBF24]',
  },
  {
    num: '05',
    title: 'Engineering Risk',
    description:
      'Correlate blocked sprint stories, aged pull requests, and unstable builds into prioritized operational risk alerts.',
    icon: AlertTriangle,
    badgeClass:
      'bg-[#FEECEC] dark:bg-[#361719] border-[#F8BEBE] dark:border-[#6E2A2D] text-[#C83733] dark:text-[#F87171]',
  },
  {
    num: '06',
    title: 'AI Engineering Copilot',
    description:
      'Query engineering health, pinpoint delivery delays, and inspect evidence-backed recommendations in natural language.',
    icon: Bot,
    badgeClass:
      'bg-[#F0EBFF] dark:bg-[#251D42] border-[#CFC2FA] dark:border-[#493782] text-[#6D38E8] dark:text-[#A78BFA]',
  },
];

const WORKFLOW_STEPS = [
  {
    title: 'Engineering Data Sources',
    detail: 'GitHub repositories, Jira sprints, SonarQube scans, and Jenkins builds.',
  },
  {
    title: 'NexusIQ Intelligence Layer',
    detail: 'Correlates commits, pull requests, issues, quality gates, and pipeline events.',
  },
  {
    title: 'Normalized Engineering Data',
    detail: 'Unified project, team, and delivery timeline models across tools.',
  },
  {
    title: 'Analytics and Risk Detection',
    detail: 'DORA metrics, PR aging detection, sprint burndowns, and bottleneck alerts.',
  },
  {
    title: 'Reports and Engineering Copilot',
    detail: 'Executive summaries, CSV exports, and contextual engineering Q&A.',
  },
];

export function LandingPage() {
  const { isAuthenticated, loginDemo } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePreview, setActivePreview] = useState<'analytics' | 'risk' | 'copilot'>('analytics');

  const handleExplore = () => {
    if (isAuthenticated) {
      navigate('/dashboard');
    } else {
      loginDemo();
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] dark:bg-[#0E1117] text-[#252A34] dark:text-[#F1F4F9]">
      {/* Top Navigation Bar (Strict 3-zone contract) */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#161B24]/95 backdrop-blur-xs border-b border-[#E5E8ED] dark:border-[#262E3D]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <Link to="/" className="whitespace-nowrap shrink-0">
            <NexusLogo />
          </Link>

          <nav
            aria-label="Landing navigation"
            className="hidden md:flex items-center gap-7 text-[13px] font-medium text-[#697386] dark:text-[#A6B0C2]"
          >
            <a href="#product" className="hover:text-[#252A34] dark:hover:text-white whitespace-nowrap shrink-0">
              Product
            </a>
            <a href="#platform" className="hover:text-[#252A34] dark:hover:text-white whitespace-nowrap shrink-0">
              Platform
            </a>
            <a href="#integrations" className="hover:text-[#252A34] dark:hover:text-white whitespace-nowrap shrink-0">
              Integrations
            </a>
            <a href="#resources" className="hover:text-[#252A34] dark:hover:text-white whitespace-nowrap shrink-0">
              Resources
            </a>
            <a href="#about" className="hover:text-[#252A34] dark:hover:text-white whitespace-nowrap shrink-0">
              About
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            <ThemeToggle />
            <Link
              to={isAuthenticated ? '/dashboard' : '/login'}
              className="text-[13px] font-medium text-[#252A34] dark:text-[#E2E8F0] hover:text-[#E87524] px-3 py-2 whitespace-nowrap shrink-0"
            >
              {isAuthenticated ? 'Open Workspace' : 'Sign in'}
            </Link>
            <Button size="sm" onClick={handleExplore}>
              Get started
            </Button>
          </div>

          <div className="md:hidden flex items-center gap-2 shrink-0">
            <ThemeToggle />
            <button
              type="button"
              aria-label="Toggle menu"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="p-2 rounded-lg text-[#4B5565] dark:text-[#CBD5E1] hover:bg-[#F5F6F8] dark:hover:bg-[#1C222D]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E5E8ED] dark:border-[#262E3D] bg-white dark:bg-[#161B24] px-4 py-4 space-y-3">
            <div className="flex flex-col gap-2 text-sm font-medium">
              <a href="#product" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Product</a>
              <a href="#platform" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Platform</a>
              <a href="#integrations" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Integrations</a>
              <a href="#resources" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Resources</a>
              <a href="#about" onClick={() => setMobileMenuOpen(false)} className="py-1.5">About</a>
            </div>
            <div className="flex items-center gap-2 pt-2 border-t border-[#E5E8ED] dark:border-[#262E3D]">
              <Link to="/login" className="flex-1">
                <Button variant="outline" className="w-full" size="sm">Sign in</Button>
              </Link>
              <Button className="flex-1" size="sm" onClick={handleExplore}>Get started</Button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="border-b border-[#E5E8ED] dark:border-[#262E3D] bg-[#F9FAFB] dark:bg-[#0E1117]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#E87524]">
              AI-Assisted Software Engineering Intelligence
            </p>
            <h1 className="font-display text-[36px] sm:text-[44px] leading-[1.1] font-extrabold tracking-tight text-[#20242D] dark:text-white text-balance">
              Engineering Intelligence, Connected.
            </h1>
            <p className="text-lg font-medium text-[#252A34] dark:text-[#E2E8F0] leading-snug">
              Understand how your engineering organization builds, delivers and improves software.
            </p>
            <p className="text-[15px] text-[#697386] dark:text-[#A6B0C2] leading-relaxed max-w-xl">
              Connect your engineering ecosystem, uncover delivery bottlenecks, monitor code quality
              and transform engineering data into actionable intelligence.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button size="lg" onClick={handleExplore}>
                <span>Explore NexusIQ</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
              <a href="#platform">
                <Button size="lg" variant="outline">
                  View Platform
                </Button>
              </a>
            </div>
            <p className="text-xs text-[#9299A5]">
              Interactive frontend demonstration · Unifies GitHub, Jira, SonarQube, and Jenkins telemetry
            </p>
          </div>

          {/* Realistic Application Composition Visual */}
          <div className="lg:col-span-6">
            <div className="rounded-xl border border-[#E5E8ED] dark:border-[#262E3D] bg-white dark:bg-[#161B24] shadow-lg overflow-hidden">
              {/* Mock App Top Bar */}
              <div className="px-5 py-3.5 border-b border-[#E5E8ED] dark:border-[#262E3D] bg-[#F9FAFB] dark:bg-[#1C222D] flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-[#252A34] dark:text-[#F1F4F9]">
                  <NexusLogo size="sm" collapsed />
                  <span>NexusIQ · Engineering Overview</span>
                </div>
                <span className="text-[11px] font-mono text-[#697386] dark:text-[#9299A5]">
                  Last 30 days
                </span>
              </div>

              <div className="p-5 space-y-5">
                {/* KPI Strip */}
                <div className="grid grid-cols-3 gap-3.5">
                  <div className="p-3.5 rounded-xl border border-[#E5E8ED] dark:border-[#262E3D] bg-[#F9FAFB] dark:bg-[#1C222D] space-y-1.5">
                    <div className="text-[11px] font-medium text-[#697386] dark:text-[#9299A5]">Deploy Frequency</div>
                    <div className="font-display text-lg font-bold tabular-nums text-[#252A34] dark:text-white">
                      34 / wk
                    </div>
                    <div className="text-[11px] font-semibold text-[#159B68] tabular-nums">+9.7%</div>
                  </div>
                  <div className="p-3.5 rounded-xl border border-[#E5E8ED] dark:border-[#262E3D] bg-[#F9FAFB] dark:bg-[#1C222D] space-y-1.5">
                    <div className="text-[11px] font-medium text-[#697386] dark:text-[#9299A5]">Avg Lead Time</div>
                    <div className="font-display text-lg font-bold tabular-nums text-[#252A34] dark:text-white">
                      21.4h
                    </div>
                    <div className="text-[11px] font-semibold text-[#159B68] tabular-nums">-15.7%</div>
                  </div>
                  <div className="p-3.5 rounded-xl border border-[#E5E8ED] dark:border-[#262E3D] bg-[#F9FAFB] dark:bg-[#1C222D] space-y-1.5">
                    <div className="text-[11px] font-medium text-[#697386] dark:text-[#9299A5]">PR Cycle Time</div>
                    <div className="font-display text-lg font-bold tabular-nums text-[#252A34] dark:text-white">
                      16.8h
                    </div>
                    <div className="text-[11px] font-semibold text-[#D9534F] tabular-nums">+18.3%</div>
                  </div>
                </div>

                {/* Delivery Trend Bars */}
                <div className="p-4 rounded-xl border border-[#E5E8ED] dark:border-[#262E3D] bg-[#F9FAFB]/60 dark:bg-[#1C222D]/60">
                  <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[#E5E8ED] dark:border-[#262E3D] text-xs">
                    <span className="font-semibold text-[#252A34] dark:text-[#F1F4F9]">
                      Weekly Delivery Throughput
                    </span>
                    <span className="text-[11px] font-mono text-[#159B68] font-semibold tabular-nums">
                      67 items · +18% MoM
                    </span>
                  </div>
                  <div className="flex items-stretch gap-3">
                    <div className="flex flex-col justify-between pb-5 text-[9px] font-mono text-[#9299A5] tabular-nums select-none">
                      <span>70</span>
                      <span>35</span>
                      <span>0</span>
                    </div>
                    <div className="relative flex-1 flex items-end gap-2 h-28 pt-3">
                      <div className="pointer-events-none absolute inset-x-0 top-3 bottom-5 flex flex-col justify-between">
                        <span className="border-t border-dashed border-[#E5E8ED] dark:border-[#2A3344]" />
                        <span className="border-t border-dashed border-[#E5E8ED] dark:border-[#2A3344]" />
                        <span className="border-t border-[#E5E8ED] dark:border-[#2A3344]" />
                      </div>
                      {[42, 48, 46, 52, 56, 51, 61, 64, 67].map((val, i) => (
                        <div key={i} className="relative z-10 flex-1 h-full flex flex-col items-center justify-end gap-1.5 group">
                          <span className="text-[9px] font-mono text-[#697386] dark:text-[#9299A5] opacity-0 group-hover:opacity-100 transition-opacity tabular-nums leading-none">
                            {val}
                          </span>
                          <div
                            className={cn(
                              'w-full rounded-t-sm transition-all duration-200',
                              i >= 7
                                ? 'bg-gradient-to-t from-[#E87524] to-[#F59B56]'
                                : 'bg-gradient-to-t from-[#20242D]/85 to-[#414B5E] dark:from-[#3985D6]/85 dark:to-[#63A7EE]'
                            )}
                            style={{ height: `${Math.round((val / 75) * 76)}%` }}
                          />
                          <span className="text-[9px] font-mono text-[#9299A5] tabular-nums leading-none">
                            W{i + 1}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Connected Signals Row */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl border border-[#E5E8ED] dark:border-[#262E3D] flex items-center justify-between gap-2">
                    <span className="font-medium text-[#252A34] dark:text-[#E2E8F0]">GitHub · 6 Repos</span>
                    <span className="text-[#E87524] font-mono font-semibold tabular-nums">5 Open PRs</span>
                  </div>
                  <div className="p-3 rounded-xl border border-[#E5E8ED] dark:border-[#262E3D] flex items-center justify-between gap-2">
                    <span className="font-medium text-[#252A34] dark:text-[#E2E8F0]">Jenkins · 5 Pipelines</span>
                    <span className="text-[#D99A24] font-mono font-semibold tabular-nums">3 Alerts</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Overview & 6 Capabilities */}
      <section id="product" className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-10">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#E87524]">
            Core Capabilities
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#20242D] dark:text-white text-balance">
            Integrations are not the product. The intelligence created by correlating engineering data is the product.
          </h2>
          <p className="text-sm text-[#697386] dark:text-[#A6B0C2] leading-relaxed">
            NexusIQ turns disconnected commits, sprint tickets, static analysis results, and CI logs into clear operational decisions.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.num}
                className="p-6 rounded-xl border border-[#E5E8ED] dark:border-[#262E3D] bg-white dark:bg-[#161B24] shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col gap-4"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      'w-12 h-10 rounded-xl border flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_2px_4px_rgba(16,24,40,0.06)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_2px_6px_rgba(0,0,0,0.25)]',
                      cap.badgeClass
                    )}
                  >
                    <Icon className="w-5 h-5 stroke-[2.15]" />
                  </span>
                  <span className="text-xs font-mono font-semibold text-[#9299A5]">{cap.num}</span>
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-display text-[16px] font-semibold text-[#252A34] dark:text-[#F1F4F9]">
                    {cap.title}
                  </h3>
                  <p className="text-[13px] text-[#697386] dark:text-[#A6B0C2] leading-relaxed">
                    {cap.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Connected Ecosystem */}
      <section id="integrations" className="border-y border-[#E5E8ED] dark:border-[#262E3D] bg-[#F9FAFB] dark:bg-[#12161E]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#E87524]">
                Connected Ecosystem
              </p>
              <h2 className="font-display text-2xl font-bold text-[#20242D] dark:text-white">
                Built around your core engineering stack
              </h2>
            </div>
            <p className="text-xs text-[#697386] dark:text-[#9299A5]">
              Planned expansion: GitLab · Bitbucket · Azure DevOps · Slack
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {(
              [
                { provider: 'github', name: 'GitHub', role: 'Source Control & PR Reviews', detail: 'Commits, branch hygiene, review turnaround, and PR aging.' },
                { provider: 'jira', name: 'Jira', role: 'Sprints & Issue Delivery', detail: 'Story points, burndown trajectory, blockers, and carryover.' },
                { provider: 'sonarqube', name: 'SonarQube', role: 'Code Quality & Gates', detail: 'Coverage, technical debt, bugs, and reliability gates.' },
                { provider: 'jenkins', name: 'Jenkins', role: 'CI/CD Pipeline Health', detail: 'Build pass rates, stage durations, and deployment cadence.' },
              ] as const
            ).map((item) => (
              <div
                key={item.name}
                className="p-5 rounded-xl border border-[#E5E8ED] dark:border-[#262E3D] bg-white dark:bg-[#161B24] shadow-[0_1px_2px_rgba(16,24,40,0.04)] space-y-3"
              >
                <div className="flex items-center gap-3 pb-3 border-b border-[#EAEDF2] dark:border-[#242C3A]">
                  <ProviderIcon provider={item.provider} />
                  <div>
                    <h3 className="text-sm font-semibold text-[#252A34] dark:text-[#F1F4F9]">{item.name}</h3>
                    <p className="text-[11px] text-[#697386] dark:text-[#9299A5]">{item.role}</p>
                  </div>
                </div>
                <p className="text-xs text-[#697386] dark:text-[#A6B0C2] leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Workflow & Interactive Preview */}
      <section id="platform" className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 grid lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#E87524]">
            Intelligence Architecture
          </p>
          <h2 className="font-display text-2xl font-bold text-[#20242D] dark:text-white">
            From raw tool events to leadership clarity
          </h2>
          <div className="space-y-2">
            {WORKFLOW_STEPS.map((step, idx) => (
              <div key={step.title} className="space-y-2">
                <div className="p-3.5 rounded-lg border border-[#E5E8ED] dark:border-[#262E3D] bg-white dark:bg-[#161B24]">
                  <div className="text-[13px] font-semibold text-[#252A34] dark:text-[#F1F4F9]">
                    {step.title}
                  </div>
                  <div className="text-xs text-[#697386] dark:text-[#9299A5] mt-0.5">{step.detail}</div>
                </div>
                {idx < WORKFLOW_STEPS.length - 1 && (
                  <div className="flex justify-center text-[#697386] dark:text-[#9299A5]">
                    <ArrowDown className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Platform Preview Switcher */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-lg font-semibold text-[#20242D] dark:text-white">
              Inside the Workspace
            </h3>
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F5F6F8] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D]">
              {(
                [
                  { id: 'analytics', label: 'Engineering Analytics' },
                  { id: 'risk', label: 'Risk Intelligence' },
                  { id: 'copilot', label: 'Copilot Preview' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActivePreview(tab.id)}
                  className={cn(
                    'px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer',
                    activePreview === tab.id
                      ? 'bg-white dark:bg-[#161B24] text-[#252A34] dark:text-white shadow-xs'
                      : 'text-[#697386] dark:text-[#A6B0C2]'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-xl border border-[#E5E8ED] dark:border-[#262E3D] bg-white dark:bg-[#161B24] space-y-4">
            {activePreview === 'analytics' && (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold">DORA & Delivery Flow Correlation</h4>
                    <p className="text-xs text-[#697386] dark:text-[#9299A5]">
                      Compare deployment cadence against PR review wait times across teams.
                    </p>
                  </div>
                  <Button size="sm" variant="outline" onClick={handleExplore}>
                    Open Dashboard
                  </Button>
                </div>
                <div className="grid sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3.5 rounded-lg bg-[#F9FAFB] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D]">
                    <div className="text-[#697386]">Change Failure Rate</div>
                    <div className="mt-1 text-xl font-bold tabular-nums">4.2%</div>
                    <div className="text-[#159B68] mt-0.5">Down from 5.4%</div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#F9FAFB] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D]">
                    <div className="text-[#697386]">Mean Time to Recovery</div>
                    <div className="mt-1 text-xl font-bold tabular-nums">1.4h</div>
                    <div className="text-[#159B68] mt-0.5">Down from 1.9h</div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#F9FAFB] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D]">
                    <div className="text-[#697386]">Sprint 48 Completion</div>
                    <div className="mt-1 text-xl font-bold tabular-nums">72.1%</div>
                    <div className="text-[#D99A24] mt-0.5">2 blocked items</div>
                  </div>
                </div>
              </>
            )}

            {activePreview === 'risk' && (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold">Prioritized Engineering Risk Feed</h4>
                    <p className="text-xs text-[#697386] dark:text-[#9299A5]">
                      Surface delivery, CI/CD, and code quality threats with supporting evidence.
                    </p>
                  </div>
                  <Button size="sm" variant="outline" onClick={handleExplore}>
                    Open Risk Center
                  </Button>
                </div>
                <div className="space-y-2.5 text-xs">
                  <div className="p-3 rounded-lg border border-[#E5E8ED] dark:border-[#262E3D] flex items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold">Repeated CI failures blocking Telemetry Ingestion merges</div>
                      <div className="text-[#697386]">Evidence: 3 consecutive failures on telemetry-ingestion-ci</div>
                    </div>
                    <span className="font-semibold text-[#D9534F] shrink-0">Critical</span>
                  </div>
                  <div className="p-3 rounded-lg border border-[#E5E8ED] dark:border-[#262E3D] flex items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold">PR review bottleneck on Core Payments API</div>
                      <div className="text-[#697386]">Evidence: 68% of reviews concentrated on 2 engineers</div>
                    </div>
                    <span className="font-semibold text-[#D99A24] shrink-0">High</span>
                  </div>
                </div>
              </>
            )}

            {activePreview === 'copilot' && (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold">Nexus Engineering Copilot (Demo)</h4>
                    <p className="text-xs text-[#697386] dark:text-[#9299A5]">
                      Ask questions backed by correlated project, PR, quality, and build evidence.
                    </p>
                  </div>
                  <Button size="sm" variant="outline" onClick={handleExplore}>
                    Try Copilot
                  </Button>
                </div>
                <div className="p-3.5 rounded-lg bg-[#F9FAFB] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D] space-y-2 text-xs">
                  <div className="font-medium text-[#E87524]">Prompt: &ldquo;What is causing our PR review delays?&rdquo;</div>
                  <p className="text-[#252A34] dark:text-[#E2E8F0] leading-relaxed">
                    PR cycle time rose to 16.8h due to reviewer concentration in Core Platform (14.6h avg review wait) and failing integration tests blocking PR #420 and PR #415.
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Key Benefits */}
          <div id="resources" className="grid sm:grid-cols-2 gap-4 pt-2">
            {[
              'Single source of truth across repos, sprints, gates, and builds',
              'Objective team-level workflow visibility without developer surveillance',
              'Instant executive reporting with CSV and print-ready views',
              'Modular frontend architecture ready for enterprise API backends',
            ].map((benefit) => (
              <div key={benefit} className="flex items-start gap-2.5 text-[13px] text-[#252A34] dark:text-[#E2E8F0]">
                <CheckCircle2 className="w-4 h-4 text-[#159B68] shrink-0 mt-0.5" />
                <span>{benefit}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quiet Enterprise Footer */}
      <footer id="about" className="border-t border-[#E5E8ED] dark:border-[#262E3D] bg-[#F9FAFB] dark:bg-[#12161E]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-8 border-b border-[#E5E8ED] dark:border-[#262E3D]">
            <div className="lg:col-span-2 space-y-3">
              <NexusLogo />
              <p className="text-xs text-[#697386] dark:text-[#9299A5] max-w-xs leading-relaxed">
                Engineering Intelligence, Connected. A B2B engineering analytics and operational intelligence demonstration platform.
              </p>
            </div>
            <div className="space-y-2 text-xs">
              <div className="font-semibold text-[#252A34] dark:text-[#F1F4F9]">Platform</div>
              <ul className="space-y-1.5 text-[#697386] dark:text-[#9299A5]">
                <li><a href="#product" className="hover:text-[#252A34] dark:hover:text-white">Product</a></li>
                <li><a href="#platform" className="hover:text-[#252A34] dark:hover:text-white">Platform</a></li>
                <li><a href="#integrations" className="hover:text-[#252A34] dark:hover:text-white">Integrations</a></li>
              </ul>
            </div>
            <div className="space-y-2 text-xs">
              <div className="font-semibold text-[#252A34] dark:text-[#F1F4F9]">Resources</div>
              <ul className="space-y-1.5 text-[#697386] dark:text-[#9299A5]">
                <li><a href="#resources" className="hover:text-[#252A34] dark:hover:text-white">Documentation</a></li>
                <li><a href="#about" className="hover:text-[#252A34] dark:hover:text-white">About</a></li>
              </ul>
            </div>
            <div className="space-y-2 text-xs">
              <div className="font-semibold text-[#252A34] dark:text-[#F1F4F9]">Legal & Demo</div>
              <ul className="space-y-1.5 text-[#697386] dark:text-[#9299A5]">
                <li><Link to="/login" className="hover:text-[#252A34] dark:hover:text-white">Privacy (Demo Notice)</Link></li>
                <li><Link to="/login" className="hover:text-[#252A34] dark:hover:text-white">Terms (Demo Notice)</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#9299A5]">
            <span>© 2026 NexusIQ. Frontend demonstration workspace.</span>
            <span>All engineering metrics shown are deterministic illustrative data.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
