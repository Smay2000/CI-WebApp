import { type ReactNode } from 'react';
import { ErrorBoundary } from '@/components/error-boundary';
import { Redirect, Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import { StoreProvider, useStore } from '@/store/store';
import { AppShell, LoginPage } from '@/app/Shell';
import { LibraryContent } from '@/app/Library';
import { InsightCardPage } from '@/app/InsightCard';
import { DigestPage, PreviousDigestPage, ScheduledPage } from '@/app/Digest';
import { NotFoundPage } from '@/app/Pages';
import { ORDER } from '@/store/content';
import { AllInsightsContent, DashboardContent } from '@/app/Dashboard';

function Router() {
  const { role } = useStore();
  if (role === null) return <LoginPage />;
  const lead = role === 'ci-lead';
  if (!lead) {
    return (
      <RoutedErrorBoundary>
        <Switch>
          <Route path="/dashboard"><AppShell><DashboardContent /></AppShell></Route>
          <Route path="/dashboard/all"><AppShell><AllInsightsContent /></AppShell></Route>
          <Route path="/insights/olympus-backorder"><InsightCardPage id="olympus-backorder" /></Route>
          <Route><Redirect to="/dashboard" /></Route>
        </Switch>
      </RoutedErrorBoundary>
    );
  }
  return (
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/"><Redirect to="/insights" /></Route>
        <Route path="/insights"><AppShell><LibraryContent /></AppShell></Route>
        <Route path="/insights/:id">
          {(p) => ORDER.includes(p.id) ? <InsightCardPage id={p.id} /> : <AppShell><NotFoundPage /></AppShell>}
        </Route>
        <Route path="/digest">{lead ? <AppShell><DigestPage /></AppShell> : <Redirect to="/insights" />}</Route>
        <Route path="/digest/previous"><AppShell><PreviousDigestPage /></AppShell></Route>
        <Route path="/digest/scheduled">{lead ? <AppShell><ScheduledPage /></AppShell> : <Redirect to="/insights" />}</Route>
        <Route path="/dashboard"><Redirect to="/insights" /></Route>
        <Route path="/landscape"><Redirect to="/insights" /></Route>
        <Route path="/health"><Redirect to="/insights" /></Route>
        <Route><AppShell><NotFoundPage /></AppShell></Route>
      </Switch>
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <StoreProvider>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <Router />
      </WouterRouter>
    </StoreProvider>
  );
}

export default App;
