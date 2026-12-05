import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, FileCheck2, Loader2, ShieldCheck } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { HERO_STUDIO_IMAGE_URL } from '../data/mockProjects';

interface AuthPageProps {
  mode: 'login' | 'register';
}

export const AuthPage: React.FC<AuthPageProps> = ({ mode }) => {
  const { navigate, login, register, loginDemo, isBusy } = useWorkspace();

  const [fullName, setFullName] = useState('');
  const [organization, setOrganization] = useState('');
  const [role, setRole] = useState('Solutions Architect');
  const [email, setEmail] = useState('claire.lin@northbridge-advisory.com');
  const [password, setPassword] = useState('demo1234');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bgFailed, setBgFailed] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({ fullName, email, organization, role, password });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete authentication.');
    }
  };

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-12">
      {/* Left Deep Navy Brand Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#0B1220] p-10 text-white lg:col-span-5 lg:flex">
        {!bgFailed && (
          <img
            src={HERO_STUDIO_IMAGE_URL}
            alt="ScopeLens specification workspace"
            referrerPolicy="no-referrer"
            onError={() => setBgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover opacity-20"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B1220]/90 via-[#0B1220]/85 to-[#0B1220]" />

        <div className="relative z-10 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 text-white">
              <FileCheck2 className="h-4 w-4" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-white">
              ScopeLens AI
            </span>
          </button>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <h2 className="font-display text-3xl font-bold tracking-tight text-white">
            Never mistake an AI assumption for a confirmed client requirement.
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Every engagement in ScopeLens preserves verbatim client text, verifies character-level
            quotations, and separates confirmed facts from open questions and risks.
          </p>

          <div className="space-y-3 border-t border-slate-800 pt-6 text-xs text-slate-300">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
              <span>Exact source offset verification for every confirmed & unclear requirement.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
              <span>Versioned project briefs with full added, modified, and removed diffing.</span>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          Phase 1 Frontend Preview · Local Workspace Session
        </p>
      </div>

      {/* Right Clean White Form Column */}
      <div className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:col-span-7 lg:px-20">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-950"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </button>
          <button
            type="button"
            onClick={() => navigate(mode === 'login' ? 'register' : 'login')}
            className="text-sm font-medium text-blue-700 hover:text-blue-800"
          >
            {mode === 'login' ? 'Create an account' : 'Sign in instead'}
          </button>
        </div>

        <div className="mx-auto my-12 w-full max-w-md">
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950">
            {mode === 'login' ? 'Sign in to ScopeLens AI' : 'Create your ScopeLens workspace'}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {mode === 'login'
              ? 'Access your project scope analyses, risk registers, and versioned briefs.'
              : 'Set up your profile to analyze client requests with strict evidence tracking.'}
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label htmlFor="auth-name" className="block text-xs font-semibold text-slate-700">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Claire Lin"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="auth-org"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Organization
                    </label>
                    <input
                      id="auth-org"
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="Northbridge Studio"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="auth-role"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Role
                    </label>
                    <input
                      id="auth-role"
                      type="text"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="Solutions Architect"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700">
                Work Email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-semibold text-slate-700"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'login' ? 'Enter password' : 'Minimum 8 characters'}
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-10 pl-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-2.5 flex items-center text-slate-400 hover:text-slate-700"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isBusy}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
            >
              {isBusy && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{mode === 'login' ? 'Sign In to Workspace' : 'Create Account'}</span>
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-3 text-slate-500">or explore immediately</span>
            </div>
          </div>

          <button
            type="button"
            onClick={loginDemo}
            disabled={isBusy}
            className="flex w-full items-center justify-center rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 disabled:opacity-60"
          >
            Continue with Demo Architect Account
          </button>
        </div>

        <p className="text-center text-xs text-slate-400">
          Authentication connects to Firebase Auth in Phase 2.
        </p>
      </div>
    </div>
  );
};
