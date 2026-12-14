import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Download,
  RefreshCw,
  ShieldCheck,
  Workflow,
} from 'lucide-react';
import { PageHeader, SectionHeader } from '@/src/components/ui/PageHeader';
import { Button } from '@/src/components/ui/Button';
import { Select } from '@/src/components/ui/Input';
import { MetricCard } from '@/src/components/ui/MetricCard';
import { Card } from '@/src/components/ui/Card';
import { StatusBadge, getToneForValue } from '@/src/components/ui/StatusBadge';
import { ProviderIcon } from '@/src/components/ui/ProviderIcon';
import { Progress } from '@/src/components/ui/EmptyState';
import { NexusAreaChart, NexusBarChart, NexusLineChart } from '@/src/components/charts/Charts';
import { useWorkspace } from '@/src/context/WorkspaceContext';
import { useNotifications } from '@/src/context/NotificationContext';
import { engineeringService } from '@/src/services/engineeringService';
import { CHART_COLORS, DATE_RANGE_OPTIONS, DateRangeValue } from '@/src/lib/constants';
import { downloadCsv, formatDateTime, formatRelativeTime } from '@/src/lib/utils';

export function DashboardPage() {
  const { projects, integrations, risks } = useWorkspace();
  const { pushToast } = useNotifications();
  const navigate = useNavigate();

  const [dateRange, setDateRange] = useState<DateRangeValue>('30d');
  const [projectId, setProjectId] = useState<string>('all');
  const [lastRefreshed, setLastRefreshed] = useState<string>(new Date().toISOString());
  const [refreshing, setRefreshing] = useState(false);

  const deliverySeries = useMemo(
    () => engineeringService.getDeliverySeries(dateRange, projectId),
    [dateRange, projectId]
  );
  const pullRequests = useMemo(() => engineeringService.getPullRequests(projectId), [projectId]);
  const builds = useMemo(() => engineeringService.getBuilds(projectId), [projectId]);
  const qualityMetrics = useMemo(() => engineeringService.getQualityMetrics(projectId), [projectId]);
  const insights = useMemo(() => engineeringService.getInsights(projectId), [projectId]);
  const sprints = engineeringService.getSprints();
  const activeSprint = sprints.find((s) => s.status === 'Active') || sprints[0];

  const activeProjectsCount = useMemo(() => {
    const filtered = projectId === 'all' ? projects : projects.filter((p) => p.id === projectId);
    return filtered.filter((p) => p.status !== 'Completed').length;
  }, [projects, projectId]);

  const openPrs = pullRequests.filter((pr) => pr.status === 'Open' || pr.status === 'Review Pending');
  const mergedPrs = pullRequests.filter((pr) => pr.status === 'Merged');
  const pendingReviews = pullRequests.filter((pr) => pr.status === 'Review Pending');
  const avgReviewHours = pullRequests.length
    ? (pullRequests.reduce((acc, p) => acc + p.reviewTimeHours, 0) / pullRequests.length).toFixed(1)
    : '0.0';

  const latestDelivery = deliverySeries[deliverySeries.length - 1];
  const avgCoverage = qualityMetrics.length
    ? (qualityMetrics.reduce((acc, q) => acc + q.coverage, 0) / qualityMetrics.length).toFixed(1)
    : '0.0';
  const totalDebt = qualityMetrics.reduce((acc, q) => acc + q.technicalDebtHours, 0);
  const totalBugs = qualityMetrics.reduce((acc, q) => acc + q.bugs, 0);
  const totalVulns = qualityMetrics.reduce((acc, q) => acc + q.vulnerabilities, 0);

  const successBuilds = builds.filter((b) => b.status === 'Success').length;
  const failedBuilds = builds.filter((b) => b.status === 'Failed').length;
  const buildPassRate = builds.length ? ((successBuilds / builds.length) * 100).toFixed(1) : '0.0';
  const avgBuildSec = builds.length
    ? Math.round(builds.reduce((acc, b) => acc + b.durationSec, 0) / builds.length)
    : 0;

  const filteredRisks = projectId === 'all' ? risks : risks.filter((r) => r.projectId === projectId);
  const openRisks = filteredRisks.filter((r) => r.status !== 'Resolved');
  const criticalRiskCount = openRisks.filter((r) => r.severity === 'Critical').length;
  const highRiskCount = openRisks.filter((r) => r.severity === 'High').length;
  const mediumRiskCount = openRisks.filter((r) => r.severity === 'Medium').length;

  const healthScore = Math.max(
    62,
    Math.round(92 - criticalRiskCount * 4 - failedBuilds * 1.5 - (Number(avgReviewHours) > 10 ? 3 : 0))
  );

  const handleRefresh = () => {
    setRefreshing(true);
    window.setTimeout(() => {
      setLastRefreshed(new Date().toISOString());
      setRefreshing(false);
      pushToast({
        title: 'Engineering metrics refreshed',
        description: 'Demo snapshot updated across connected tool datasets.',
        variant: 'success',
      });
    }, 350);
  };

  const handleExport = () => {
    downloadCsv(
      `nexusiq-overview-${dateRange}.csv`,
      ['Metric', 'Value', 'Scope'],
      [
        ['Active Projects', activeProjectsCount, projectId],
        ['Deployment Frequency (weekly)', latestDelivery?.deployments ?? 0, dateRange],
        ['Average Lead Time (hours)', latestDelivery?.leadTimeHours ?? 0, dateRange],
        ['Average PR Review Time (hours)', avgReviewHours, projectId],
        ['Change Failure Rate (%)', latestDelivery?.changeFailureRate ?? 0, dateRange],
        ['Engineering Health Score', `${healthScore}/100`, projectId],
        ['Build Success Rate (%)', buildPassRate, projectId],
        ['Open Risks', openRisks.length, projectId],
      ]
    );
    pushToast({
      title: 'Overview exported',
      description: 'Downloaded CSV summary for current filter scope.',
      variant: 'info',
    });
  };

  const sprintCompletedTasks = activeSprint.issues.filter((i) => i.status === 'Done').length;
  const sprintBlockedTasks = activeSprint.issues.filter((i) => i.status === 'Blocked').length;
  const sprintRemainingTasks = activeSprint.issues.length - sprintCompletedTasks;
  const sprintPct = Math.round((activeSprint.completedPoints / activeSprint.plannedPoints) * 100);

  return (
    <div className="space-y-7">
      <PageHeader
        title="Engineering Overview"
        description="Monitor engineering performance, delivery health and operational risks."
        actions={
          <>
            <Select
              aria-label="Date range filter"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as DateRangeValue)}
              options={DATE_RANGE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
            />
            <Select
              aria-label="Project filter"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              options={[
                { value: 'all', label: 'All Projects' },
                ...projects.map((p) => ({ value: p.id, label: `${p.key} · ${p.name}` })),
              ]}
            />
            <Button variant="outline" size="md" onClick={handleRefresh} loading={refreshing}>
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </Button>
            <Button variant="secondary" size="md" onClick={handleExport}>
              <Download className="w-3.5 h-3.5" />
              <span>Export</span>
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#697386] dark:text-[#9299A5] -mt-4">
        <span>
          Showing simulated demo metrics · Last refreshed {formatDateTime(lastRefreshed)}
        </span>
        <span className="tabular-nums">
          Scope: {projectId === 'all' ? `${projects.length} projects` : projects.find((p) => p.id === projectId)?.name} · {DATE_RANGE_OPTIONS.find((d) => d.value === dateRange)?.label}
        </span>
      </div>

      {/* 6 KPI Cards */}
      <section aria-label="Key Engineering KPIs" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricCard
          label="Active Projects"
          value={activeProjectsCount}
          unit="projects"
          deltaText="+1"
          previousPeriodText="vs last quarter"
          trendDirection="up"
          trendIsGood={true}
          sparkline={[4, 4, 5, 5, 5, activeProjectsCount]}
          tooltip="Number of non-completed engineering projects in scope."
          onClick={() => navigate('/projects')}
        />
        <MetricCard
          label="Deployment Frequency"
          value={latestDelivery?.deployments ?? 34}
          unit="/ wk"
          deltaText="+9.7%"
          previousPeriodText="vs prior period"
          trendDirection="up"
          trendIsGood={true}
          sparkline={deliverySeries.map((d) => d.deployments)}
          tooltip="Weekly production deployments across monitored Jenkins pipelines."
          onClick={() => navigate('/delivery')}
        />
        <MetricCard
          label="Average Lead Time"
          value={latestDelivery?.leadTimeHours ?? 21.4}
          unit="hrs"
          deltaText="-15.7%"
          previousPeriodText="faster than prior"
          trendDirection="down"
          trendIsGood={true}
          sparkline={deliverySeries.map((d) => d.leadTimeHours)}
          tooltip="Median elapsed time from commit to production deployment."
          onClick={() => navigate('/delivery')}
        />
        <MetricCard
          label="PR Cycle Time"
          value={latestDelivery?.cycleTimeHours ?? 16.8}
          unit="hrs"
          deltaText="+18.3%"
          previousPeriodText="slower review wait"
          trendDirection="up"
          trendIsGood={false}
          sparkline={deliverySeries.map((d) => d.cycleTimeHours)}
          tooltip="Average elapsed time from pull request creation to merge."
          onClick={() => navigate('/pull-requests')}
        />
        <MetricCard
          label="Change Failure Rate"
          value={`${latestDelivery?.changeFailureRate ?? 4.2}%`}
          deltaText="-1.2 pts"
          previousPeriodText="vs prior period"
          trendDirection="down"
          trendIsGood={true}
          sparkline={deliverySeries.map((d) => d.changeFailureRate)}
          tooltip="Percentage of deployments requiring rollback or hotfix."
          onClick={() => navigate('/delivery')}
        />
        <MetricCard
          label="Engineering Health"
          value={healthScore}
          unit="/ 100"
          deltaText="-2 pts"
          previousPeriodText="illustrative index"
          trendDirection="down"
          trendIsGood={false}
          sparkline={[86, 85, 84, 84, 83, healthScore]}
          tooltip="Illustrative composite index combining delivery flow, quality gates, CI stability, and open risks."
          onClick={() => navigate('/risks')}
        />
      </section>

      {/* Connected Engineering Stack */}
      <section className="space-y-3">
        <SectionHeader
          title="Connected Engineering Stack"
          description="Unified status across source control, sprint tracking, code quality, and CI/CD (Demo integrations)."
          action={
            <Link to="/integrations" className="text-xs font-medium text-[#E87524] hover:underline inline-flex items-center gap-1">
              <span>Manage integrations</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {integrations.map((item) => {
            const summaryRows =
              item.provider === 'github'
                ? [
                    { k: 'Repositories', v: `${projects.length}` },
                    { k: 'Open PRs', v: `${openPrs.length}` },
                    { k: 'Weekly Commits', v: '96' },
                    { k: 'Avg Review', v: `${avgReviewHours}h` },
                  ]
                : item.provider === 'jira'
                ? [
                    { k: 'Active Sprint', v: 'Sprint 48' },
                    { k: 'Open Issues', v: `${sprintRemainingTasks}` },
                    { k: 'Blocked Issues', v: `${sprintBlockedTasks}` },
                    { k: 'Sprint Progress', v: `${sprintPct}%` },
                  ]
                : item.provider === 'sonarqube'
                ? [
                    { k: 'Quality Gates', v: `${qualityMetrics.filter((q) => q.qualityGate === 'Passed').length}/${qualityMetrics.length} Pass` },
                    { k: 'Avg Coverage', v: `${avgCoverage}%` },
                    { k: 'Tech Debt', v: `${totalDebt}h` },
                    { k: 'Bugs / Vulns', v: `${totalBugs} / ${totalVulns}` },
                  ]
                : [
                    { k: 'Pipelines', v: '5 active' },
                    { k: 'Pass Rate', v: `${buildPassRate}%` },
                    { k: 'Failed Builds', v: `${failedBuilds}` },
                    { k: 'Avg Duration', v: `${Math.floor(avgBuildSec / 60)}m ${avgBuildSec % 60}s` },
                  ];

            return (
              <Card
                key={item.id}
                interactive
                onClick={() => navigate(`/integrations?provider=${item.provider}`)}
                className="flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ProviderIcon provider={item.provider} />
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[#252A34] dark:text-[#F1F4F9]">{item.name}</h3>
                      <p className="text-[11px] text-[#9299A5] truncate">
                        Sync {item.lastSyncAt ? formatRelativeTime(item.lastSyncAt) : 'Not synced'}
                      </p>
                    </div>
                  </div>
                  <StatusBadge label={item.status} tone={getToneForValue(item.status)} />
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-2 border-t border-[#E5E8ED] dark:border-[#262E3D] text-xs">
                  {summaryRows.map((row) => (
                    <div key={row.k}>
                      <span className="block text-[11px] text-[#9299A5]">{row.k}</span>
                      <span className="font-semibold text-[#252A34] dark:text-[#F1F4F9] tabular-nums">{row.v}</span>
                    </div>
                  ))}
                </div>

                <div className="text-xs font-medium text-[#E87524] inline-flex items-center gap-1">
                  <span>View details</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Delivery Analytics + Sprint Health */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card className="xl:col-span-7 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[#EAEDF2] dark:border-[#242C3A]">
            <div className="space-y-0.5">
              <h2 className="text-[15px] font-semibold">Delivery Trends & Lead Time</h2>
              <p className="text-xs text-[#697386] dark:text-[#9299A5]">
                Weekly deployment cadence vs average lead time (hours)
              </p>
            </div>
            <Link to="/delivery" className="text-xs font-medium text-[#E87524] hover:underline whitespace-nowrap shrink-0">
              Explore Delivery →
            </Link>
          </div>
          <NexusLineChart
            data={deliverySeries}
            xKey="week"
            height={270}
            series={[
              { dataKey: 'deployments', name: 'Deployments', color: CHART_COLORS.orange },
              { dataKey: 'leadTimeHours', name: 'Lead Time (hrs)', color: CHART_COLORS.info },
              { dataKey: 'cycleTimeHours', name: 'PR Cycle (hrs)', color: CHART_COLORS.slate, dashed: true },
            ]}
          />
        </Card>

        <Card className="xl:col-span-5 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-2 pb-3.5 border-b border-[#EAEDF2] dark:border-[#242C3A]">
            <div className="space-y-0.5">
              <h2 className="text-[15px] font-semibold">Sprint Health · {activeSprint.name.split('—')[0].trim()}</h2>
              <p className="text-xs text-[#697386] dark:text-[#9299A5]">
                {activeSprint.completedPoints} of {activeSprint.plannedPoints} story points completed ({sprintPct}%)
              </p>
            </div>
            <Link to="/sprints" className="text-xs font-medium text-[#E87524] hover:underline shrink-0 whitespace-nowrap">
              Sprint Details →
            </Link>
          </div>

          <Progress value={sprintPct} tone={sprintBlockedTasks > 0 ? 'warning' : 'success'} />

          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[#F9FAFB] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D] space-y-1">
              <span className="text-[#9299A5] block">Completed</span>
              <span className="text-sm font-bold tabular-nums">{sprintCompletedTasks} tasks</span>
            </div>
            <div className="p-3 rounded-lg bg-[#F9FAFB] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D] space-y-1">
              <span className="text-[#9299A5] block">Remaining</span>
              <span className="text-sm font-bold tabular-nums">{sprintRemainingTasks} tasks</span>
            </div>
            <div className="p-3 rounded-lg bg-[#F9FAFB] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D] space-y-1">
              <span className="text-[#9299A5] block">Blocked</span>
              <span className="text-sm font-bold text-[#D9534F] tabular-nums">{sprintBlockedTasks} tasks</span>
            </div>
          </div>

          <div className="pt-2 border-t border-[#EAEDF2] dark:border-[#242C3A]">
            <NexusAreaChart
              data={activeSprint.burndown}
              xKey="day"
              height={180}
              unit=" pts"
              series={[
                { dataKey: 'ideal', name: 'Ideal Points', color: CHART_COLORS.muted, dashed: true },
                { dataKey: 'actual', name: 'Remaining Points', color: CHART_COLORS.orange },
              ]}
            />
          </div>
        </Card>
      </section>

      {/* Throughput + PR Intelligence */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card className="xl:col-span-5 flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[#EAEDF2] dark:border-[#242C3A] space-y-0.5">
            <h2 className="text-[15px] font-semibold">Weekly Throughput</h2>
            <p className="text-xs text-[#697386] dark:text-[#9299A5]">Completed engineering work items per week</p>
          </div>
          <NexusBarChart
            data={deliverySeries}
            xKey="week"
            height={255}
            series={[{ dataKey: 'throughput', name: 'Completed Items', color: CHART_COLORS.charcoal }]}
          />
        </Card>

        <Card className="xl:col-span-7 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[#EAEDF2] dark:border-[#242C3A]">
            <div className="space-y-0.5">
              <h2 className="text-[15px] font-semibold">Pull Request Intelligence</h2>
              <p className="text-xs text-[#697386] dark:text-[#9299A5]">
                {openPrs.length} open · {mergedPrs.length} merged · {pendingReviews.length} pending review · {avgReviewHours}h avg review
              </p>
            </div>
            <Link to="/pull-requests" className="text-xs font-medium text-[#E87524] hover:underline whitespace-nowrap shrink-0">
              All Pull Requests →
            </Link>
          </div>

          <div className="overflow-x-auto border border-[#E5E8ED] dark:border-[#262E3D] rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F9FAFB] dark:bg-[#1C222D] border-b border-[#E5E8ED] dark:border-[#262E3D] text-[#697386]">
                  <th className="px-3 py-2.5 font-semibold">PR</th>
                  <th className="px-3 py-2.5 font-semibold">Repository</th>
                  <th className="px-3 py-2.5 font-semibold">Reviewer</th>
                  <th className="px-3 py-2.5 font-semibold text-right">Age</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E8ED] dark:divide-[#262E3D]">
                {pullRequests.slice(0, 5).map((pr) => (
                  <tr
                    key={pr.id}
                    onClick={() => navigate(`/pull-requests?pr=${pr.id}`)}
                    className="hover:bg-[#F9FAFB] dark:hover:bg-[#1C222D] cursor-pointer"
                  >
                    <td className="px-3 py-2.5 font-medium max-w-[230px] truncate">
                      <span className="font-mono text-[#9299A5] mr-1.5">{pr.id}</span>
                      {pr.title}
                    </td>
                    <td className="px-3 py-2.5 text-[#697386] dark:text-[#9299A5]">{pr.repository.split('/')[1]}</td>
                    <td className="px-3 py-2.5">{pr.reviewer}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{pr.ageHours}h</td>
                    <td className="px-3 py-2.5">
                      <StatusBadge label={pr.status} tone={getToneForValue(pr.status)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      {/* Code Quality & CI/CD Health + Risk Overview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-4 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[#EAEDF2] dark:border-[#242C3A]">
            <h2 className="text-[15px] font-semibold flex items-center gap-2.5">
              <span className="w-9 h-8 rounded-lg bg-gradient-to-b from-[#E9FBF3] to-[#D9F5E9] dark:from-[#153C2E] dark:to-[#0E2B21] border border-[#9AE1C4] dark:border-[#266E54] text-[#098257] dark:text-[#34D399] shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 stroke-[2.15]" />
              </span>
              <span>Code Quality Health</span>
            </h2>
            <Link to="/quality" className="text-xs font-medium text-[#E87524] hover:underline whitespace-nowrap shrink-0">
              Details →
            </Link>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-[#697386] dark:text-[#9299A5]">
              <span>Coverage Index</span>
              <span className="font-mono font-semibold tabular-nums">{avgCoverage}%</span>
            </div>
            <Progress value={Number(avgCoverage)} tone={Number(avgCoverage) >= 80 ? 'success' : 'warning'} />
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[#F9FAFB] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D] space-y-1">
              <span className="text-[#9299A5] block">Quality Gates</span>
              <span className="text-base font-bold tabular-nums">
                {qualityMetrics.filter((q) => q.qualityGate === 'Passed').length}/{qualityMetrics.length} Passed
              </span>
            </div>
            <div className="p-3 rounded-lg bg-[#F9FAFB] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D] space-y-1">
              <span className="text-[#9299A5] block">Avg Coverage</span>
              <span className="text-base font-bold tabular-nums">{avgCoverage}%</span>
            </div>
            <div className="p-3 rounded-lg bg-[#F9FAFB] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D] space-y-1">
              <span className="text-[#9299A5] block">Technical Debt</span>
              <span className="text-base font-bold tabular-nums">{totalDebt}h</span>
            </div>
            <div className="p-3 rounded-lg bg-[#F9FAFB] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D] space-y-1">
              <span className="text-[#9299A5] block">Bugs / Vulns</span>
              <span className="text-base font-bold tabular-nums">
                {totalBugs} / {totalVulns}
              </span>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-4 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[#EAEDF2] dark:border-[#242C3A]">
            <h2 className="text-[15px] font-semibold flex items-center gap-2.5">
              <span className="w-9 h-8 rounded-lg bg-gradient-to-b from-[#FFF4EB] to-[#FFE7D4] dark:from-[#402515] dark:to-[#2E1A0E] border border-[#F8C398] dark:border-[#7A4421] text-[#D4550C] dark:text-[#FB923C] shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] flex items-center justify-center shrink-0">
                <Workflow className="w-4 h-4 stroke-[2.15]" />
              </span>
              <span>CI/CD Stability</span>
            </h2>
            <Link to="/cicd" className="text-xs font-medium text-[#E87524] hover:underline whitespace-nowrap shrink-0">
              Pipelines →
            </Link>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-[#697386] dark:text-[#9299A5]">
              <span>Pipeline Pass Rate</span>
              <span className="font-mono font-semibold tabular-nums">{buildPassRate}%</span>
            </div>
            <Progress value={Number(buildPassRate)} tone={Number(buildPassRate) >= 85 ? 'success' : 'warning'} />
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[#F9FAFB] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D] space-y-1">
              <span className="text-[#9299A5] block">Build Success Rate</span>
              <span className="text-base font-bold tabular-nums">{buildPassRate}%</span>
            </div>
            <div className="p-3 rounded-lg bg-[#F9FAFB] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D] space-y-1">
              <span className="text-[#9299A5] block">Failed Builds</span>
              <span className="text-base font-bold text-[#D9534F] tabular-nums">{failedBuilds}</span>
            </div>
            <div className="p-3 rounded-lg bg-[#F9FAFB] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D] space-y-1">
              <span className="text-[#9299A5] block">Avg Duration</span>
              <span className="text-base font-bold tabular-nums">
                {Math.floor(avgBuildSec / 60)}m {avgBuildSec % 60}s
              </span>
            </div>
            <div className="p-3 rounded-lg bg-[#F9FAFB] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D] space-y-1">
              <span className="text-[#9299A5] block">Total Runs</span>
              <span className="text-base font-bold tabular-nums">{builds.length}</span>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-4 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[#EAEDF2] dark:border-[#242C3A]">
            <h2 className="text-[15px] font-semibold flex items-center gap-2.5">
              <span className="w-9 h-8 rounded-lg bg-gradient-to-b from-[#FFF0F0] to-[#FDE2E2] dark:from-[#3D1A1C] dark:to-[#2B1214] border border-[#F6B4B4] dark:border-[#752D30] text-[#C83733] dark:text-[#F87171] shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4 stroke-[2.15]" />
              </span>
              <span>Risk Overview</span>
            </h2>
            <Link to="/risks" className="text-xs font-medium text-[#E87524] hover:underline whitespace-nowrap shrink-0">
              View all risks →
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-2.5 text-xs">
            <div className="p-3 rounded-lg bg-[#FEF2F2] dark:bg-[#311A1B] border border-[#F8CCCC] dark:border-[#4E2627] space-y-1">
              <span className="text-[#B93A37] dark:text-[#F87171] block">Critical</span>
              <span className="text-lg font-bold text-[#B93A37] dark:text-[#F87171] tabular-nums">
                {criticalRiskCount}
              </span>
            </div>
            <div className="p-3 rounded-lg bg-[#FEF8EC] dark:bg-[#2F2514] border border-[#F6DFB0] dark:border-[#4D3B1A] space-y-1">
              <span className="text-[#A16D0F] dark:text-[#FBBF24] block">High</span>
              <span className="text-lg font-bold text-[#A16D0F] dark:text-[#FBBF24] tabular-nums">
                {highRiskCount}
              </span>
            </div>
            <div className="p-3 rounded-lg bg-[#F9FAFB] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D] space-y-1">
              <span className="text-[#697386] dark:text-[#9299A5] block">Medium</span>
              <span className="text-lg font-bold tabular-nums">{mediumRiskCount}</span>
            </div>
          </div>
          <div className="pt-2 border-t border-[#EAEDF2] dark:border-[#242C3A] text-xs text-[#697386] dark:text-[#9299A5] leading-relaxed">
            Top affected: <span className="font-medium text-[#252A34] dark:text-[#F1F4F9]">Telemetry Ingestion Pipeline</span> ·{' '}
            <span className="font-medium text-[#252A34] dark:text-[#F1F4F9]">Core Payments API</span>
          </div>
        </Card>
      </section>

      {/* Nexus Insights */}
      <section className="space-y-3">
        <SectionHeader
          title="Nexus Insights"
          description="Illustrative demo insights generated from correlated engineering signals."
          action={
            <Link to="/copilot" className="text-xs font-medium text-[#E87524] hover:underline">
              Ask Engineering Copilot →
            </Link>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {insights.map((insight) => (
            <Card key={insight.id} className="flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge label={insight.severity} tone={getToneForValue(insight.severity)} />
                  <span className="text-xs text-[#9299A5]">{insight.affectedProjectName}</span>
                </div>
                <h3 className="text-[14px] font-semibold text-[#252A34] dark:text-[#F1F4F9]">
                  {insight.title}
                </h3>
                <p className="text-xs text-[#697386] dark:text-[#A6B0C2] leading-relaxed">
                  {insight.explanation}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E5E8ED] dark:border-[#262E3D] flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono text-[11px] text-[#697386] dark:text-[#9299A5]">
                  {insight.supportingMetric}
                </span>
                <button
                  type="button"
                  onClick={() => navigate(insight.targetRoute)}
                  className="font-medium text-[#E87524] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Investigate</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
