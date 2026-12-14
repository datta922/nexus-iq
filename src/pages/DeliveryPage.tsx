import { useMemo, useState } from 'react';
import { PageHeader } from '@/src/components/ui/PageHeader';
import { MetricCard } from '@/src/components/ui/MetricCard';
import { Card } from '@/src/components/ui/Card';
import { Select } from '@/src/components/ui/Input';
import { DataTable, ColumnDef } from '@/src/components/ui/DataTable';
import { StatusBadge, getToneForValue } from '@/src/components/ui/StatusBadge';
import { NexusAreaChart, NexusBarChart, NexusDonutChart, NexusLineChart } from '@/src/components/charts/Charts';
import { useWorkspace } from '@/src/context/WorkspaceContext';
import { engineeringService } from '@/src/services/engineeringService';
import { CHART_COLORS, DATE_RANGE_OPTIONS, DateRangeValue } from '@/src/lib/constants';

interface DeliveryRow {
  projectId: string;
  projectName: string;
  teamName: string;
  repository: string;
  completedItems: number;
  avgLeadTimeHours: number;
  deployments: number;
  changeFailureRate: number;
  status: string;
}

export function DeliveryPage() {
  const { projects } = useWorkspace();
  const teams = engineeringService.getTeams();

  const [dateRange, setDateRange] = useState<DateRangeValue>('30d');
  const [projectFilter, setProjectFilter] = useState('all');
  const [teamFilter, setTeamFilter] = useState('all');
  const [repoFilter, setRepoFilter] = useState('all');

  const series = useMemo(
    () => engineeringService.getDeliverySeries(dateRange, projectFilter),
    [dateRange, projectFilter]
  );

  const latest = series[series.length - 1];

  const cycleDistribution = [
    { bucket: '0–4h', count: 14 },
    { bucket: '4–12h', count: 23 },
    { bucket: '12–24h', count: 16 },
    { bucket: '24–48h', count: 9 },
    { bucket: '48h+', count: 5 },
  ];

  const statusBreakdown = [
    { name: 'Deployed', value: 49, color: CHART_COLORS.success },
    { name: 'In Review', value: 11, color: CHART_COLORS.orange },
    { name: 'Blocked', value: 4, color: CHART_COLORS.danger },
    { name: 'In Progress', value: 18, color: CHART_COLORS.info },
  ];

  const rows: DeliveryRow[] = useMemo(() => {
    const builds = engineeringService.getBuilds();
    return projects
      .map((p, idx) => {
        const team = teams.find((t) => t.id === p.teamId);
        const pBuilds = builds.filter((b) => b.projectId === p.id);
        const failed = pBuilds.filter((b) => b.status === 'Failed').length;
        const cfr = pBuilds.length ? Number(((failed / pBuilds.length) * 100).toFixed(1)) : 2.5;
        return {
          projectId: p.id,
          projectName: p.name,
          teamName: team?.name || 'Engineering',
          repository: p.repository,
          completedItems: 14 + idx * 5,
          avgLeadTimeHours: Number((14.8 + idx * 3.1).toFixed(1)),
          deployments: 4 + ((idx + 2) % 6) * 2,
          changeFailureRate: cfr,
          status: p.status,
        };
      })
      .filter((row) => {
        if (projectFilter !== 'all' && row.projectId !== projectFilter) return false;
        if (teamFilter !== 'all' && row.teamName !== teamFilter) return false;
        if (repoFilter !== 'all' && row.repository !== repoFilter) return false;
        return true;
      });
  }, [projects, teams, projectFilter, teamFilter, repoFilter]);

  const columns: ColumnDef<DeliveryRow>[] = [
    { key: 'project', header: 'Project', sortValue: (r) => r.projectName, render: (r) => <span className="font-semibold">{r.projectName}</span> },
    { key: 'team', header: 'Team', sortValue: (r) => r.teamName, render: (r) => <span>{r.teamName}</span> },
    { key: 'completed', header: 'Completed Items', align: 'right', sortValue: (r) => r.completedItems, render: (r) => r.completedItems },
    { key: 'leadTime', header: 'Avg Lead Time', align: 'right', sortValue: (r) => r.avgLeadTimeHours, render: (r) => `${r.avgLeadTimeHours}h` },
    { key: 'deploys', header: 'Deployments', align: 'right', sortValue: (r) => r.deployments, render: (r) => r.deployments },
    { key: 'cfr', header: 'Change Failure Rate', align: 'right', sortValue: (r) => r.changeFailureRate, render: (r) => `${r.changeFailureRate}%` },
    { key: 'status', header: 'Status', sortValue: (r) => r.status, render: (r) => <StatusBadge label={r.status} tone={getToneForValue(r.status)} /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Delivery Intelligence"
        description="Understand how efficiently engineering work moves from planning to production."
        actions={
          <Select
            aria-label="Date range"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as DateRangeValue)}
            options={DATE_RANGE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
          />
        }
      />

      {/* DORA KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          label="Deployment Frequency"
          value={latest?.deployments ?? 34}
          unit="/ week"
          deltaText="+9.7%"
          previousPeriodText="vs prior period"
          trendDirection="up"
          trendIsGood={true}
          sparkline={series.map((s) => s.deployments)}
          tooltip="Number of production releases per week across selected scope."
        />
        <MetricCard
          label="Lead Time for Changes"
          value={latest?.leadTimeHours ?? 21.4}
          unit="hrs"
          deltaText="-15.7%"
          previousPeriodText="faster than prior"
          trendDirection="down"
          trendIsGood={true}
          sparkline={series.map((s) => s.leadTimeHours)}
          tooltip="Average duration from initial commit to production deployment."
        />
        <MetricCard
          label="Change Failure Rate"
          value={`${latest?.changeFailureRate ?? 4.2}%`}
          deltaText="-1.2 pts"
          previousPeriodText="illustrative DORA metric"
          trendDirection="down"
          trendIsGood={true}
          sparkline={series.map((s) => s.changeFailureRate)}
          tooltip="Share of deployments causing a production incident or rollback."
        />
        <MetricCard
          label="Mean Time to Recovery"
          value={latest?.mttrHours ?? 1.4}
          unit="hrs"
          deltaText="-22%"
          previousPeriodText="vs prior period"
          trendDirection="down"
          trendIsGood={true}
          sparkline={series.map((s) => s.mttrHours)}
          tooltip="Average elapsed time to restore service after a failed release."
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[#EAEDF2] dark:border-[#242C3A] space-y-0.5">
            <h2 className="text-[15px] font-semibold">Lead Time Trend (Hours)</h2>
            <p className="text-xs text-[#697386] dark:text-[#9299A5]">Commit-to-production vs pull request cycle duration</p>
          </div>
          <NexusLineChart
            data={series}
            xKey="week"
            height={255}
            unit="h"
            series={[
              { dataKey: 'leadTimeHours', name: 'Lead Time', color: CHART_COLORS.info },
              { dataKey: 'cycleTimeHours', name: 'Cycle Time', color: CHART_COLORS.orange },
            ]}
          />
        </Card>

        <Card className="flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[#EAEDF2] dark:border-[#242C3A] space-y-0.5">
            <h2 className="text-[15px] font-semibold">Deployment Frequency & Throughput</h2>
            <p className="text-xs text-[#697386] dark:text-[#9299A5]">Completed work items alongside weekly production releases</p>
          </div>
          <NexusAreaChart
            data={series}
            xKey="week"
            height={255}
            series={[
              { dataKey: 'throughput', name: 'Work Items Completed', color: CHART_COLORS.info },
              { dataKey: 'deployments', name: 'Deployments', color: CHART_COLORS.orange },
            ]}
          />
        </Card>

        <Card className="flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[#EAEDF2] dark:border-[#242C3A] space-y-0.5">
            <h2 className="text-[15px] font-semibold">Cycle Time Distribution</h2>
            <p className="text-xs text-[#697386] dark:text-[#9299A5]">Pull request completion volume across time buckets</p>
          </div>
          <NexusBarChart
            data={cycleDistribution}
            xKey="bucket"
            height={250}
            series={[{ dataKey: 'count', name: 'Pull Requests', color: CHART_COLORS.orange }]}
          />
        </Card>

        <Card className="flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[#EAEDF2] dark:border-[#242C3A] space-y-0.5">
            <h2 className="text-[15px] font-semibold">Delivery Status Breakdown</h2>
            <p className="text-xs text-[#697386] dark:text-[#9299A5]">Current stage distribution of active engineering items</p>
          </div>
          <NexusDonutChart data={statusBreakdown} height={250} centerLabel="Work Items" />
        </Card>
      </div>

      {/* Filters & Delivery Table */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <Select
            aria-label="Filter by project"
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Projects' },
              ...projects.map((p) => ({ value: p.id, label: p.name })),
            ]}
          />
          <Select
            aria-label="Filter by team"
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Teams' },
              ...teams.map((t) => ({ value: t.name, label: t.name })),
            ]}
          />
          <Select
            aria-label="Filter by repository"
            value={repoFilter}
            onChange={(e) => setRepoFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Repositories' },
              ...projects.map((p) => ({ value: p.repository, label: p.repository.split('/')[1] })),
            ]}
          />
        </div>

        <DataTable data={rows} columns={columns} keyExtractor={(r) => r.projectId} />
      </div>
    </div>
  );
}
