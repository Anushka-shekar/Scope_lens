import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  FolderPlus,
  Search,
  Trash2,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { ProjectStatus, RiskSeverity } from '../types/scope';

type StatusFilter = 'All' | ProjectStatus;

export const DashboardPage: React.FC = () => {
  const { projects, selectProject, navigate, deleteProject, user } = useWorkspace();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');

  const metrics = useMemo(() => {
    let confirmed = 0;
    let unclear = 0;
    let missing = 0;
    let openRisks = 0;
    let unansweredQuestions = 0;

    projects.forEach((p) => {
      confirmed += p.analysis.confirmedRequirements.length;
      unclear += p.analysis.unclearRequirements.length;
      missing += p.analysis.missingRequirements.length;
      openRisks += p.analysis.risks.filter((r) => r.status === 'Open').length;
      unansweredQuestions += p.analysis.clarificationQuestions.filter((q) => !q.answered).length;
    });

    return { confirmed, unclear, missing, openRisks, unansweredQuestions };
  }, [projects]);

  const requirementChartData = useMemo(
    () =>
      projects.map((p) => ({
        name: p.name.split(' ').slice(0, 2).join(' '),
        Confirmed: p.analysis.confirmedRequirements.length,
        Unclear: p.analysis.unclearRequirements.length,
        Missing: p.analysis.missingRequirements.length,
      })),
    [projects]
  );

  const riskSeverityData = useMemo(() => {
    const counts: Record<RiskSeverity, number> = {
      [RiskSeverity.CRITICAL]: 0,
      [RiskSeverity.HIGH]: 0,
      [RiskSeverity.MEDIUM]: 0,
      [RiskSeverity.LOW]: 0,
    };
    projects.forEach((p) => {
      p.analysis.risks.forEach((r) => {
        counts[r.severity] += 1;
      });
    });
    return [
      { severity: 'Critical', count: counts[RiskSeverity.CRITICAL], color: '#DC2626' },
      { severity: 'High', count: counts[RiskSeverity.HIGH], color: '#D97706' },
      { severity: 'Medium', count: counts[RiskSeverity.MEDIUM], color: '#2563EB' },
      { severity: 'Low', count: counts[RiskSeverity.LOW], color: '#64748B' },
    ];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.clientOrganization.toLowerCase().includes(q) ||
        p.domain.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [projects, searchQuery, statusFilter]);

  const statusTextColor = (status: ProjectStatus) => {
    switch (status) {
      case ProjectStatus.APPROVED:
        return 'text-emerald-700';
      case ProjectStatus.IN_REVIEW:
        return 'text-blue-700';
      case ProjectStatus.AWAITING_CLIENT:
        return 'text-amber-700';
      default:
        return 'text-violet-700';
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {user?.organization || 'ScopeLens Workspace'} · Scope Analytics Overview
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950">
            Project Scope Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('new-project')}
          className="inline-flex items-center gap-2 self-start rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap sm:self-auto"
        >
          <FolderPlus className="h-4 w-4" />
          <span>Analyze New Client Request</span>
        </button>
      </div>

      {/* 4-Column Flat KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Active Projects</p>
          <p className="mt-2 font-mono text-3xl font-bold text-slate-950 tabular-nums">
            {projects.length}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            100% quote verification across baselines
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Confirmed Requirements</p>
          <p className="mt-2 font-mono text-3xl font-bold text-blue-700 tabular-nums">
            {metrics.confirmed}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            Backed by exact client quotations & offsets
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Unclear & Missing Gaps</p>
          <p className="mt-2 font-mono text-3xl font-bold text-violet-700 tabular-nums">
            {metrics.unclear + metrics.missing}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {metrics.unclear} unclear · {metrics.missing} missing
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Open Risks & Questions</p>
          <p className="mt-2 font-mono text-3xl font-bold text-amber-700 tabular-nums">
            {metrics.openRisks}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {metrics.unansweredQuestions} client questions awaiting reply
          </p>
        </div>
      </div>

      {/* Analytics Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-950">
                Requirement Classification by Project
              </h2>
              <p className="text-xs text-slate-500">
                Comparison of evidence-backed Confirmed vs. Unclear and Missing items
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="font-medium text-blue-700">Confirmed</span>
              <span className="font-medium text-amber-700">Unclear</span>
              <span className="font-medium text-violet-700">Missing</span>
            </div>
          </div>

          <div className="mt-5 h-[240px] w-full">
            {requirementChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={requirementChartData} barSize={26}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#475569', fontSize: 12 }}
                    axisLine={{ stroke: '#E2E8F0' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="Confirmed" stackId="a" fill="#2563EB" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="Unclear" stackId="a" fill="#D97706" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="Missing" stackId="a" fill="#7C3AED" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                Create a project to populate classification analytics.
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div>
            <h2 className="text-base font-semibold text-slate-950">
              Scope Risk Distribution
            </h2>
            <p className="text-xs text-slate-500">
              Aggregated risks across all workspace engagements by severity
            </p>
          </div>

          <div className="mt-5 h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskSeverityData} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="severity"
                  width={68}
                  tick={{ fill: '#334155', fontSize: 12, fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={20}>
                  {riskSeverityData.map((entry) => (
                    <Cell key={entry.severity} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Projects Table with Search & Segmented Status Filter */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-base font-semibold text-slate-950">Client Scope Engagements</h2>
            <p className="text-xs text-slate-500">
              Select any project to inspect evidence citations, risks, and editable briefs
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search project or client..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-1.5 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none sm:w-56"
              />
            </div>

            <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1">
              {(
                ['All', ProjectStatus.ANALYZED, ProjectStatus.IN_REVIEW, ProjectStatus.AWAITING_CLIENT, ProjectStatus.APPROVED] as StatusFilter[]
              ).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    statusFilter === tab
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-semibold text-slate-900">No matching projects found</p>
            <p className="mt-1 text-xs text-slate-500">
              Adjust your search filter or submit a new client request for scope analysis.
            </p>
            <button
              type="button"
              onClick={() => navigate('new-project')}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <FolderPlus className="h-3.5 w-3.5" />
              <span>Create First Project</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                  <th className="px-5 py-3">Project & Client</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Confirmed</th>
                  <th className="px-4 py-3 text-right">Unclear</th>
                  <th className="px-4 py-3 text-right">Missing</th>
                  <th className="px-4 py-3 text-right">Risks</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProjects.map((project) => (
                  <tr
                    key={project.id}
                    className="group transition-colors hover:bg-slate-50/80"
                  >
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => selectProject(project.id, 'request-analysis')}
                        className="text-left"
                      >
                        <p className="font-semibold text-slate-950 group-hover:text-blue-700">
                          {project.name}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {project.clientOrganization} · {project.domain}
                        </p>
                      </button>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`text-xs font-semibold ${statusTextColor(project.status)}`}>
                        {project.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-blue-700 tabular-nums">
                      {project.analysis.confirmedRequirements.length}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-amber-700 tabular-nums">
                      {project.analysis.unclearRequirements.length}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-violet-700 tabular-nums">
                      {project.analysis.missingRequirements.length}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-medium text-slate-700 tabular-nums">
                      {project.analysis.risks.length}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500 tabular-nums">
                      {new Date(project.updatedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => selectProject(project.id, 'request-analysis')}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-700 whitespace-nowrap"
                        >
                          <span>Open</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProject(project.id)}
                          title="Delete project"
                          className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
