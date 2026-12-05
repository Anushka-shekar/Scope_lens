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
import { Plus, ShieldAlert } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { RiskSeverity, RiskStatus, ScopeRisk } from '../types/scope';

export const RiskAnalysisPage: React.FC = () => {
  const { activeProject, updateActiveProject, pushToast } = useWorkspace();
  const [statusFilter, setStatusFilter] = useState<'All' | RiskStatus>('All');
  const [showAddForm, setShowAddForm] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<ScopeRisk['category']>('Scope Creep');
  const [newSeverity, setNewSeverity] = useState<RiskSeverity>(RiskSeverity.HIGH);
  const [newRootCause, setNewRootCause] = useState('');
  const [newMitigation, setNewMitigation] = useState('');

  const risks = useMemo(() => {
    if (!activeProject) return [];
    return activeProject.analysis.risks.filter(
      (r) => statusFilter === 'All' || r.status === statusFilter
    );
  }, [activeProject, statusFilter]);

  const chartData = useMemo(() => {
    if (!activeProject) return [];
    const counts = {
      Critical: 0,
      High: 0,
      Medium: 0,
      Low: 0,
    };
    activeProject.analysis.risks.forEach((r) => {
      counts[r.severity] += 1;
    });
    return [
      { label: 'Critical', count: counts.Critical, color: '#DC2626' },
      { label: 'High', count: counts.High, color: '#D97706' },
      { label: 'Medium', count: counts.Medium, color: '#2563EB' },
      { label: 'Low', count: counts.Low, color: '#64748B' },
    ];
  }, [activeProject]);

  if (!activeProject) return null;

  const updateRiskStatus = async (riskId: string, nextStatus: RiskStatus) => {
    await updateActiveProject((proj) => ({
      ...proj,
      analysis: {
        ...proj.analysis,
        risks: proj.analysis.risks.map((r) =>
          r.id === riskId ? { ...r, status: nextStatus } : r
        ),
      },
    }));
    pushToast({ title: `Risk marked as ${nextStatus}`, tone: 'info' });
  };

  const handleAddRisk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newMitigation.trim()) return;
    const nextCode = `RSK-0${activeProject.analysis.risks.length + 1}`;
    const item: ScopeRisk = {
      id: `rsk-${Date.now()}`,
      code: nextCode,
      title: newTitle.trim(),
      category: newCategory,
      severity: newSeverity,
      likelihood: 'Medium',
      rootCause: newRootCause.trim() || 'Identified during architectural scope review.',
      linkedRequirementCodes: [],
      businessImpact: 'Potential timeline, budget, or delivery quality impact if left unresolved.',
      mitigationStrategy: newMitigation.trim(),
      status: RiskStatus.OPEN,
    };

    await updateActiveProject((proj) => ({
      ...proj,
      analysis: {
        ...proj.analysis,
        risks: [item, ...proj.analysis.risks],
      },
    }));

    setNewTitle('');
    setNewRootCause('');
    setNewMitigation('');
    setShowAddForm(false);
    pushToast({ title: `${nextCode} added to Risk Register`, tone: 'success' });
  };

  const severityTextClass = (sev: RiskSeverity) => {
    switch (sev) {
      case RiskSeverity.CRITICAL:
        return 'text-rose-700';
      case RiskSeverity.HIGH:
        return 'text-amber-700';
      case RiskSeverity.MEDIUM:
        return 'text-blue-700';
      default:
        return 'text-slate-600';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-rose-700">
            Delivery Risk Register ·{' '}
            <span className="font-mono tabular-nums">
              {activeProject.analysis.risks.filter((r) => r.status === RiskStatus.OPEN).length} Open
            </span>{' '}
            ·{' '}
            <span className="font-mono tabular-nums">
              {activeProject.analysis.risks.filter((r) => r.status === RiskStatus.MITIGATED).length}{' '}
              Mitigated
            </span>
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950">
            Risk Analysis
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Commercial, technical, compliance, and integration risks derived from unclear and
            missing project requirements.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 self-start rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap sm:self-auto"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Risk</span>
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddRisk}
          className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5"
        >
          <h2 className="text-sm font-semibold text-slate-950">Add Custom Scope Risk</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Risk title..."
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:col-span-1"
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as ScopeRisk['category'])}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              <option value="Scope Creep">Scope Creep</option>
              <option value="Technical">Technical</option>
              <option value="Integration">Integration</option>
              <option value="Timeline">Timeline</option>
              <option value="Compliance">Compliance</option>
              <option value="Commercial">Commercial</option>
            </select>
            <select
              value={newSeverity}
              onChange={(e) => setNewSeverity(e.target.value as RiskSeverity)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              {Object.values(RiskSeverity).map((s) => (
                <option key={s} value={s}>
                  Severity: {s}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              value={newRootCause}
              onChange={(e) => setNewRootCause(e.target.value)}
              placeholder="Root cause..."
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              value={newMitigation}
              onChange={(e) => setNewMitigation(e.target.value)}
              placeholder="Mitigation strategy..."
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Save Risk
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Compact Risk Chart + Filter Bar */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
          <h2 className="text-sm font-semibold text-slate-950">Severity Breakdown</h2>
          <div className="mt-4 h-[170px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="label"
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
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry) => (
                    <Cell key={entry.label} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
              <ShieldAlert className="h-4 w-4 text-rose-600" />
              <span>Risk Governance Summary</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Update risk statuses as client discovery resolves integration dependencies or locks
              Phase 1 MVP exclusions. Mitigated risks remain logged for Statement of Work audit
              traceability.
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <span className="text-xs font-medium text-slate-500">Filter register by status:</span>
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(['All', RiskStatus.OPEN, RiskStatus.MITIGATED, RiskStatus.ACCEPTED] as const).map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatusFilter(tab)}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      statusFilter === tab
                        ? 'bg-white text-slate-950 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab}
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Risk Register Cards */}
      <div className="space-y-4">
        {risks.map((risk) => (
          <div key={risk.id} className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-slate-800">{risk.code}</span>
                  <span aria-hidden="true">·</span>
                  <span>{risk.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className={`font-semibold ${severityTextClass(risk.severity)}`}>
                    {risk.severity} Severity
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{risk.likelihood} Likelihood</span>
                  {risk.linkedRequirementCodes.length > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-slate-600">
                        Refs: {risk.linkedRequirementCodes.join(', ')}
                      </span>
                    </>
                  )}
                </div>
                <h2 className="mt-1.5 text-base font-bold text-slate-950">{risk.title}</h2>
              </div>

              <select
                aria-label={`Status for ${risk.code}`}
                value={risk.status}
                onChange={(e) => updateRiskStatus(risk.id, e.target.value as RiskStatus)}
                className="self-start rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
              >
                {Object.values(RiskStatus).map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 text-xs md:grid-cols-3">
              <div>
                <p className="font-semibold text-slate-800">Root Cause</p>
                <p className="mt-1 leading-relaxed text-slate-600">{risk.rootCause}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-800">Business Impact</p>
                <p className="mt-1 leading-relaxed text-slate-600">{risk.businessImpact}</p>
              </div>
              <div>
                <p className="font-semibold text-blue-800">Mitigation Strategy</p>
                <p className="mt-1 leading-relaxed text-slate-700">{risk.mitigationStrategy}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
