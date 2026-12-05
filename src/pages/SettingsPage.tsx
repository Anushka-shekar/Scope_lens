import React, { useState } from 'react';
import { Lock, RotateCcw, Save, ShieldCheck } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { UserSettings } from '../types/scope';

export const SettingsPage: React.FC = () => {
  const { user, settings, updateProfile, updateSettings, resetDemoData, isBusy } = useWorkspace();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [organization, setOrganization] = useState(user?.organization || '');
  const [role, setRole] = useState(user?.role || '');

  const [clarificationTone, setClarificationTone] = useState<UserSettings['clarificationTone']>(
    settings.clarificationTone
  );
  const [vagueSensitivity, setVagueSensitivity] = useState<UserSettings['vagueTermSensitivity']>(
    settings.vagueTermSensitivity
  );
  const [deliverableGrouping, setDeliverableGrouping] = useState<
    UserSettings['defaultDeliverableGrouping']
  >(settings.defaultDeliverableGrouping);
  const [autoSaveBriefDrafts, setAutoSaveBriefDrafts] = useState(settings.autoSaveBriefDrafts);
  const [emailDigestEnabled, setEmailDigestEnabled] = useState(settings.emailDigestEnabled);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({ fullName, organization, role });
  };

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettings({
      clarificationTone,
      vagueTermSensitivity: vagueSensitivity,
      defaultDeliverableGrouping: deliverableGrouping,
      autoSaveBriefDrafts,
      emailDigestEnabled,
    });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-medium text-slate-500">Workspace Configuration</p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage your profile details, scope analysis defaults, and evidence verification policy.
        </p>
      </div>

      {/* Profile Form */}
      <form
        onSubmit={handleSaveProfile}
        className="space-y-5 rounded-xl border border-slate-200 bg-white p-6"
      >
        <div>
          <h2 className="text-base font-semibold text-slate-950">Architect Profile</h2>
          <p className="text-xs text-slate-500">
            Appears as the author on brief version snapshots and exported client documents.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Email Address</label>
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Organization</label>
            <input
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Title / Role</label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-4">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Profile</span>
          </button>
        </div>
      </form>

      {/* Evidence Guardrail + Analysis Preferences */}
      <form
        onSubmit={handleSavePreferences}
        className="space-y-5 rounded-xl border border-slate-200 bg-white p-6"
      >
        <div>
          <h2 className="text-base font-semibold text-slate-950">Analysis & Evidence Policy</h2>
          <p className="text-xs text-slate-500">
            Configure clarification tone, vague-term detection thresholds, and workflow defaults.
          </p>
        </div>

        {/* Locked Core Invariant */}
        <div className="flex items-start justify-between gap-4 rounded-lg border border-blue-200 bg-blue-50/40 p-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" />
            <div>
              <p className="text-sm font-semibold text-slate-950">
                Strict Evidence Verification (Always Enforced)
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                Confirmed requirements must match a verified verbatim quotation in the client
                request. Unverified assumptions are automatically classified as Unclear or Missing.
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-blue-800 whitespace-nowrap">
            <Lock className="h-3.5 w-3.5" />
            <span>Locked On</span>
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Clarification Question Tone
            </label>
            <select
              value={clarificationTone}
              onChange={(e) =>
                setClarificationTone(e.target.value as UserSettings['clarificationTone'])
              }
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option value="Executive">Executive</option>
              <option value="Consultative">Consultative</option>
              <option value="Technical">Technical</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Vague Term Sensitivity
            </label>
            <select
              value={vagueSensitivity}
              onChange={(e) =>
                setVagueSensitivity(e.target.value as UserSettings['vagueTermSensitivity'])
              }
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option value="High">High (Flag all subjective adjectives)</option>
              <option value="Balanced">Balanced</option>
              <option value="Focused">Focused (SLA & architecture only)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Deliverable Grouping
            </label>
            <select
              value={deliverableGrouping}
              onChange={(e) =>
                setDeliverableGrouping(
                  e.target.value as UserSettings['defaultDeliverableGrouping']
                )
              }
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option value="Phase">By Project Phase</option>
              <option value="Discipline">By Engineering Discipline</option>
            </select>
          </div>
        </div>

        <div className="space-y-3 border-t border-slate-100 pt-4 text-xs">
          <label className="flex items-center justify-between gap-4">
            <span className="text-slate-700">Auto-save brief edits locally between snapshots</span>
            <input
              type="checkbox"
              checked={autoSaveBriefDrafts}
              onChange={(e) => setAutoSaveBriefDrafts(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
          </label>
          <label className="flex items-center justify-between gap-4">
            <span className="text-slate-700">Weekly summary of open clarification items</span>
            <input
              type="checkbox"
              checked={emailDigestEnabled}
              onChange={(e) => setEmailDigestEnabled(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
          </label>
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-4">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Preferences</span>
          </button>
        </div>
      </form>

      {/* Local Persistence Info & Reset */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-sm font-semibold text-slate-950">Workspace Storage &amp; Sample Data</h2>
          <p className="mt-1 text-xs text-slate-600">
            Projects and version snapshots are saved locally in your browser while scope analysis,
            follow-up diffs, and Scope Guide run on the server-side Gemini API.
          </p>
        </div>
        <button
          type="button"
          onClick={resetDemoData}
          disabled={isBusy}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Sample Projects</span>
        </button>
      </div>
    </div>
  );
};
