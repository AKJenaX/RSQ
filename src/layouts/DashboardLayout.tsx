import React, { useRef } from 'react';
import { Outlet, Navigate, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { isFirebaseConfigured } from '../firebase/config';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase/config';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Banknote,
  HeartPulse,
  FileBarChart,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Package,
  PieChart,
  Receipt,
  Settings,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import { cn } from '../lib/utils';

const NAV = [
  {
    group: 'Overview',
    items: [{ to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    group: 'Operations',
    items: [
      { to: '/incidents', label: 'Incidents', icon: AlertTriangle },
      { to: '/live-map', label: 'Live Map', icon: Map },
      { to: '/volunteers', label: 'Volunteers', icon: Users },
      { to: '/resources', label: 'Resources', icon: Package },
    ],
  },
  {
    group: 'Coordination',
    items: [
      { to: '/activity', label: 'Activity', icon: Activity },
      { to: '/analytics', label: 'Analytics', icon: BarChart3 },
    ],
  },
  {
    group: 'Financial Management',
    items: [
      { to: '/donations', label: 'Donations', icon: Banknote },
      { to: '/funds', label: 'Funds & Allocation', icon: PieChart },
      { to: '/expenses', label: 'Expenses', icon: Receipt },
      { to: '/financial-reports', label: 'Financial Reports', icon: FileBarChart },
    ],
  },
] as const;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
interface DashboardLayoutProps {
  title?: string;
  subtitle?: string;
}

export function DashboardLayout(_props: DashboardLayoutProps): React.ReactElement {
  const { user, loading, isAuthority, authError } = useAuth();
  const location = useLocation();
  const drawer = useRef<HTMLDialogElement>(null);

  React.useEffect(() => {
    const desktop = window.matchMedia('(min-width: 64rem)');
    const close = () => drawer.current?.close();
    desktop.addEventListener('change', close);
    return () => desktop.removeEventListener('change', close);
  }, []);

  React.useEffect(() => {
    drawer.current?.close();
    window.scrollTo(0, 0);
  }, [location.pathname]);

  if (!isFirebaseConfigured()) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8">
        <div className="max-w-md text-center space-y-4">
          <Settings className="mx-auto h-12 w-12 text-muted-foreground" strokeWidth={1.5} />
          <h1 className="text-xl font-semibold">Firebase Configuration Required</h1>
          <p className="text-sm text-muted-foreground">
            Copy <code className="px-1 py-0.5 bg-secondary rounded text-xs">.env.example</code> to{' '}
            <code className="px-1 py-0.5 bg-secondary rounded text-xs">.env.local</code> and fill in your Firebase credentials.
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Verifying authority credentials…
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!isAuthority) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
        <ShieldAlert className="h-12 w-12 text-destructive" strokeWidth={1.5} />
        <h1 className="text-xl font-semibold">Access Restricted</h1>
        <p className="text-sm text-muted-foreground max-w-sm">
          Your account does not have authority-level permissions.
        </p>
        {authError && <p className="text-xs text-destructive">{authError.message}</p>}
        <button
          className="flex items-center gap-2 rounded-md border border-border px-4 py-2 text-sm hover:bg-secondary"
          onClick={() => signOut(auth)}
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    );
  }

  const identity = user.displayName || user.email || 'Authority';
  const initial = identity.charAt(0).toUpperCase();
  const current = NAV.flatMap(group => [...group.items]).find(item =>
    location.pathname.startsWith(item.to) || (item.to === '/incidents' && location.pathname.startsWith('/reports'))
  );

  const sidebar = (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex items-center gap-3 border-b border-sidebar-border px-4 py-4">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground">
          <ShieldAlert className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-semibold uppercase leading-none tracking-wider">
            RSQ Authority
          </p>
          <p className="mt-1 truncate text-[11px] uppercase tracking-widest text-muted-foreground">
            Command Center
          </p>
        </div>
        <button
          className="ml-auto shrink-0 rounded p-1 text-muted-foreground lg:hidden"
          onClick={() => drawer.current?.close()}
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 min-h-0 overflow-y-auto px-3 py-4">
        {NAV.map((group) => (
          <div key={group.group} className="mb-4">
            <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              {group.group}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      onClick={() => drawer.current?.close()}
                      className={({ isActive }) => cn(
                        'flex items-center gap-3 rounded-md px-2.5 py-2 text-sm transition-colors',
                        (isActive || current?.to === item.to)
                          ? 'bg-primary/12 font-semibold text-primary ring-1 ring-inset ring-primary/20'
                          : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-foreground',
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <button
          onClick={() => signOut(auth)}
          className="flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-sm text-sidebar-foreground transition-colors hover:bg-destructive/15 hover:text-destructive"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 border-r border-sidebar-border lg:block">
        {sidebar}
      </aside>

      <dialog
        ref={drawer}
        aria-label="Navigation"
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 border-r border-sidebar-border backdrop:bg-black/60"
        onClick={event => {
          if (event.target === event.currentTarget) drawer.current?.close();
        }}
      >
        {sidebar}
      </dialog>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border bg-background/95 px-4 py-3 backdrop-blur sm:flex sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <button
              className="shrink-0 rounded-md border border-border p-2 lg:hidden"
              onClick={() => drawer.current?.showModal()}
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="hidden text-sm text-muted-foreground sm:inline">Command Center</span>
            <span className="hidden text-muted-foreground sm:inline" aria-hidden>/</span>
            <span className="truncate text-sm font-semibold">{current?.label ?? _props.title}</span>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <NavLink
              to="/system"
              className="flex items-center gap-2 rounded-md p-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground aria-[current]:text-primary"
              aria-label="System health"
              title="System health"
            >
              <HeartPulse className="h-4 w-4" />
              <span className="hidden sm:inline">System health</span>
            </NavLink>
            <span title={identity} className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-primary/25 bg-primary/10 text-sm font-semibold text-primary">
              {initial}
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-[1400px] space-y-6 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
