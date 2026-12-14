import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';

interface AppShellProps {
  title: string;
  subtitle?: string;
  parentCrumb?: { label: string; to: string };
  headerActions?: React.ReactNode;
  children: React.ReactNode;
  maxWidthClass?: string;
}

const DISCO_OPTIONS = [
  'LESCO',
  'FESCO',
  'IESCO',
  'MEPCO',
  'GEPCO',
  'HESCO',
  'SEPCO',
  'PESCO',
  'QESCO',
  'K-Electric',
];

export function AppShell({
  title,
  subtitle,
  parentCrumb,
  headerActions,
  children,
  maxWidthClass = 'max-w-7xl',
}: AppShellProps) {
  const {
    language,
    setLanguage,
    preferences,
    updatePreferences,
    health,
    bills,
    user,
    authEnabled,
    authModalOpen,
    setAuthModalOpen,
    signIn,
    signUp,
    signOut,
    showToast,
  } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [formState, setFormState] = useState({
    displayName: preferences.displayName,
    provider: preferences.provider,
    city: preferences.city,
    meterRef: preferences.meterRef,
  });

  const location = useLocation();
  const initials = preferences.displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const firstName = preferences.displayName.split(' ')[0] || 'Subhan';

  const openSettingsModal = () => {
    setFormState({
      displayName: preferences.displayName,
      provider: preferences.provider,
      city: preferences.city,
      meterRef: preferences.meterRef,
    });
    setSettingsOpen(true);
    setSidebarOpen(false);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await updatePreferences(formState);
      setSettingsOpen(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save settings.', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      if (authMode === 'signin') {
        await signIn(authEmail, authPassword);
      } else {
        await signUp(authEmail, authPassword);
      }
      setAuthPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const navItems = [
    { to: '/dashboard', icon: 'dashboard', label: language === 'ur' ? 'جائزہ (Overview)' : 'Overview' },
    { to: '/scan', icon: 'document_scanner', label: language === 'ur' ? 'بل اسکین کریں' : 'Analyze Bill' },
    { to: '/history', icon: 'history', label: language === 'ur' ? 'بل ہسٹری' : 'Bill History' },
    { to: '/analysis', icon: 'analytics', label: language === 'ur' ? 'تفصیلی تجزیہ' : 'Consumption' },
    {
      to: '/calculator',
      icon: 'calculate',
      label: language === 'ur' ? 'بجلی کیلکولیٹر' : 'Electricity Calculator',
    },
  ];

  const attentionBill = bills.find((b) => b.status === 'Attention') || bills[0];

  return (
    <div className="min-h-screen flex bg-canvas-bg pb-16 lg:pb-0">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-primary-navy/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={cn(
          'fixed lg:static inset-y-0 left-0 z-50 w-60 bg-card-bg border-r border-border-hairline flex flex-col justify-between transform transition-transform duration-surface-enter ease-surface-enter shrink-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div>
          <div className="h-16 px-4 flex items-center justify-between border-b border-border-hairline">
            <Link
              to="/"
              className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue rounded"
            >
              <div className="w-8 h-8 rounded bg-primary-navy text-on-primary-navy flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  bolt
                </span>
              </div>
              <span className="font-headline text-title-md text-text-primary tracking-tight">
                Bijli Dost
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded text-text-secondary hover:text-text-primary"
              aria-label="Close navigation"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          <nav className="p-3 flex flex-col gap-1" aria-label="Main navigation">
            {navItems.map((item) => {
              const isAnalysis =
                item.to === '/analysis' && location.pathname.startsWith('/analysis');
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-3 py-2 rounded transition-colors duration-state-change',
                      isActive || isAnalysis
                        ? 'bg-primary-navy text-on-primary-navy'
                        : 'text-text-secondary hover:bg-surface-subtle hover:text-text-primary'
                    )
                  }
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="font-label text-label-md">{item.label}</span>
                </NavLink>
              );
            })}

            <button
              type="button"
              onClick={openSettingsModal}
              className="flex items-center gap-3 px-3 py-2 rounded text-left text-text-secondary hover:bg-surface-subtle hover:text-text-primary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                settings
              </span>
              <span className="font-label text-label-md">
                {language === 'ur' ? 'ترتیبات (Settings)' : 'Settings'}
              </span>
            </button>
          </nav>
        </div>

        {/* Bottom Sidebar: Status, Language & User Profile */}
        <div className="p-3 border-t border-border-hairline flex flex-col gap-3">
          {health?.demoMode && (
            <div className="px-2.5 py-1.5 rounded bg-electric-blue-soft border border-electric-blue/20 flex items-center justify-between gap-2">
              <span className="font-label text-label-sm text-on-electric-blue-soft">
                Demo Mode Active
              </span>
              <span className="w-2 h-2 rounded-full bg-electric-blue shrink-0" aria-hidden="true" />
            </div>
          )}

          <div
            className="flex items-center justify-between px-2 py-1.5 rounded bg-surface-subtle border border-border-hairline"
            role="group"
            aria-label="Language selector"
          >
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={cn(
                'flex-1 py-1 rounded-sm font-label text-label-sm transition-colors duration-state-change',
                language === 'en'
                  ? 'bg-card-bg text-text-primary shadow-sm'
                  : 'text-text-secondary hover:text-text-primary'
              )}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage('ur')}
              className={cn(
                'flex-1 py-1 rounded-sm font-label text-label-sm transition-colors duration-state-change',
                language === 'ur'
                  ? 'bg-card-bg text-text-primary shadow-sm'
                  : 'text-text-secondary hover:text-text-primary'
              )}
            >
              اردو
            </button>
          </div>

          <button
            type="button"
            onClick={openSettingsModal}
            className="flex items-center gap-2.5 px-2 py-1.5 rounded hover:bg-surface-subtle text-left transition-colors duration-state-change"
          >
            <div className="w-8 h-8 rounded-full bg-electric-blue-soft text-on-electric-blue-soft flex items-center justify-center font-label text-label-sm shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="font-label text-label-md text-text-primary truncate">
                {preferences.displayName}
              </p>
              <p className="font-body text-body-sm text-text-secondary truncate">
                {preferences.provider} • {preferences.city}
              </p>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-16 bg-card-bg border-b border-border-hairline px-gutter-md lg:px-gutter-xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded text-text-secondary hover:text-text-primary"
              aria-label="Open navigation"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                menu
              </span>
            </button>
            <div className="flex items-center gap-2 min-w-0">
              {parentCrumb && (
                <>
                  <Link
                    to={parentCrumb.to}
                    className="hidden sm:inline font-body text-body-sm text-text-secondary hover:text-text-primary"
                  >
                    {parentCrumb.label}
                  </Link>
                  <span className="hidden sm:inline text-border-strong" aria-hidden="true">
                    /
                  </span>
                </>
              )}
              <span className="font-title text-title-md text-text-primary truncate">{title}</span>
              {subtitle && (
                <>
                  <span className="hidden sm:inline text-border-strong" aria-hidden="true">
                    /
                  </span>
                  <span className="hidden sm:inline font-body text-body-sm text-text-secondary truncate">
                    {subtitle}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 relative">
            {authEnabled && !user && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setAuthModalOpen(true)}
              >
                Sign In
              </Button>
            )}
            {headerActions}

            <div className="relative">
              <Button
                variant="icon"
                size="icon"
                type="button"
                aria-label="Notifications"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  notifications
                </span>
                <span
                  className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-electric-blue"
                  aria-hidden="true"
                />
              </Button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-md border border-border-hairline bg-card-bg p-3 shadow-[0_8px_24px_rgba(16,27,53,0.12)] z-40">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-border-hairline">
                    <span className="font-label text-label-md text-text-primary">Notifications</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-text-secondary hover:text-text-primary"
                      aria-label="Close notifications"
                    >
                      <span className="material-symbols-outlined text-[16px]">close</span>
                    </button>
                  </div>
                  {attentionBill ? (
                    <Link
                      to={`/analysis/${attentionBill.id}`}
                      onClick={() => setNotifOpen(false)}
                      className="block p-2.5 rounded bg-surface-subtle hover:bg-surface-muted transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-label text-label-sm text-text-primary">
                          {attentionBill.billingMonth}
                        </span>
                        <Badge variant="warning" dot>
                          {attentionBill.status}
                        </Badge>
                      </div>
                      <p className="font-body text-body-sm text-text-secondary">
                        {attentionBill.aiInsights[language].dashboardBanner}
                      </p>
                    </Link>
                  ) : (
                    <p className="font-body text-body-sm text-text-secondary">
                      No pending alerts.
                    </p>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={openSettingsModal}
              className="hidden sm:inline-flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded border border-border-hairline bg-card-bg hover:bg-surface-subtle transition-colors duration-state-change"
              aria-label="Profile settings"
            >
              <span className="w-6 h-6 rounded-full bg-primary-navy text-on-primary-navy flex items-center justify-center font-label text-label-sm">
                {firstName[0]?.toUpperCase() || 'S'}
              </span>
              <span className="font-label text-label-md text-text-primary">{firstName}</span>
              <span
                className="material-symbols-outlined text-[16px] text-text-secondary"
                aria-hidden="true"
              >
                expand_more
              </span>
            </button>
          </div>
        </header>

        {/* Workspace */}
        <main
          className={cn(
            'flex-1 w-full mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg lg:py-gutter-xl flex flex-col gap-gutter-lg',
            maxWidthClass
          )}
        >
          {children}
        </main>
      </div>

      {/* Bottom Mobile Navigation Bar */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-card-bg border-t border-border-hairline h-16 px-2 grid grid-cols-4 items-center"
        aria-label="Mobile bottom navigation"
      >
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            cn(
              'flex flex-col items-center justify-center gap-0.5',
              isActive ? 'text-primary-navy' : 'text-text-secondary hover:text-text-primary'
            )
          }
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            dashboard
          </span>
          <span className="font-label text-label-sm">Overview</span>
        </NavLink>
        <NavLink
          to="/scan"
          className={({ isActive }) =>
            cn(
              'flex flex-col items-center justify-center gap-0.5',
              isActive ? 'text-primary-navy' : 'text-text-secondary hover:text-text-primary'
            )
          }
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            document_scanner
          </span>
          <span className="font-label text-label-sm">Analyze</span>
        </NavLink>
        <NavLink
          to="/history"
          className={({ isActive }) =>
            cn(
              'flex flex-col items-center justify-center gap-0.5',
              isActive ? 'text-primary-navy' : 'text-text-secondary hover:text-text-primary'
            )
          }
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            history
          </span>
          <span className="font-label text-label-sm">History</span>
        </NavLink>
        <NavLink
          to="/calculator"
          className={({ isActive }) =>
            cn(
              'flex flex-col items-center justify-center gap-0.5',
              isActive ? 'text-primary-navy' : 'text-text-secondary hover:text-text-primary'
            )
          }
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            calculate
          </span>
          <span className="font-label text-label-sm">Calculator</span>
        </NavLink>
      </nav>

      {/* Household Settings Modal */}
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent>
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-border-hairline">
            <div>
              <h2 className="font-title text-title-lg text-text-primary">Household Settings</h2>
              <p className="font-body text-body-sm text-text-secondary">
                Configure your meter reference, electricity provider, and connection status.
              </p>
            </div>
            <DialogClose asChild>
              <button
                type="button"
                className="p-1.5 rounded text-text-secondary hover:text-text-primary"
                aria-label="Close settings"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </DialogClose>
          </div>

          <form onSubmit={handleSaveSettings} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-label text-label-sm text-text-secondary mb-1">
                  Display Name
                </label>
                <Input
                  value={formState.displayName}
                  onChange={(e) => setFormState((s) => ({ ...s, displayName: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="block font-label text-label-sm text-text-secondary mb-1">
                  City
                </label>
                <Input
                  value={formState.city}
                  onChange={(e) => setFormState((s) => ({ ...s, city: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-label text-label-sm text-text-secondary mb-1">
                  Default Provider (DISCO)
                </label>
                <select
                  value={formState.provider}
                  onChange={(e) => setFormState((s) => ({ ...s, provider: e.target.value }))}
                  className="w-full rounded border border-border-strong bg-card-bg px-3 py-2 font-body text-body-md text-text-primary focus:border-electric-blue focus:ring-2 focus:ring-electric-blue/20 focus:outline-none"
                >
                  {DISCO_OPTIONS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-label text-label-sm text-text-secondary mb-1">
                  Meter Reference
                </label>
                <Input
                  value={formState.meterRef}
                  onChange={(e) => setFormState((s) => ({ ...s, meterRef: e.target.value }))}
                  className="font-mono"
                />
              </div>
            </div>

            <div className="bg-surface-subtle border border-border-hairline rounded p-3 flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-text-secondary">Database Mode</span>
                <Badge variant={health?.demoMode ? 'info' : 'success'} dot>
                  {health?.demoMode ? 'Demo Mode (In-Memory)' : 'Supabase Connected'}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-text-secondary">
                  Backend Gemini AI
                </span>
                <Badge variant={health?.aiConfigured ? 'success' : 'warning'} dot>
                  {health?.aiConfigured ? 'Secured on Server' : 'Offline Fallback'}
                </Badge>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2">
              {authEnabled && user ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    signOut();
                    setSettingsOpen(false);
                  }}
                >
                  Sign Out
                </Button>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-2.5">
                <DialogClose asChild>
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit" disabled={savingSettings}>
                  {savingSettings ? 'Saving...' : 'Save Preferences'}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Supabase Auth Modal */}
      <Dialog open={authModalOpen} onOpenChange={setAuthModalOpen}>
        <DialogContent>
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-border-hairline">
            <div>
              <h2 className="font-title text-title-lg text-text-primary">
                {authMode === 'signin' ? 'Sign in to Bijli Dost' : 'Create Household Account'}
              </h2>
              <p className="font-body text-body-sm text-text-secondary">
                Access your private electricity bills and appliance history.
              </p>
            </div>
            <DialogClose asChild>
              <button
                type="button"
                className="p-1.5 rounded text-text-secondary hover:text-text-primary"
                aria-label="Close sign in"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </DialogClose>
          </div>

          <form onSubmit={handleAuthSubmit} className="flex flex-col gap-3.5">
            {authError && (
              <div className="rounded border border-danger/30 bg-danger-soft px-3 py-2 text-on-danger-soft font-body text-body-sm">
                {authError}
              </div>
            )}
            <div>
              <label className="block font-label text-label-sm text-text-secondary mb-1">
                Email
              </label>
              <Input
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                required
                placeholder="household@example.com"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm text-text-secondary mb-1">
                Password
              </label>
              <Input
                type="password"
                minLength={6}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                required
                placeholder="At least 6 characters"
              />
            </div>
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => {
                  setAuthError(null);
                  setAuthMode(authMode === 'signin' ? 'signup' : 'signin');
                }}
                className="font-label text-label-sm text-electric-blue-hover hover:underline"
              >
                {authMode === 'signin' ? 'Need an account? Sign up' : 'Have an account? Sign in'}
              </button>
              <Button type="submit" disabled={authBusy}>
                {authBusy
                  ? 'Please wait...'
                  : authMode === 'signin'
                    ? 'Sign In'
                    : 'Create Account'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
