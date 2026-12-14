import { type ReactNode } from 'react';
import { ErrorBoundary } from '@/components/error-boundary';
import { Redirect, Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import { StoreProvider } from '@/store/store';
import { AppShell } from '@/app/Shell';
import { LibraryContent } from '@/app/Library';
import { InsightCardPage } from '@/app/InsightCard';
import { DigestPage, ScheduledPage } from '@/app/Digest';
import { HealthPage, LandscapePage, NotFoundPage } from '@/app/Pages';
import { ORDER } from '@/store/content';

function Router() {
  return (
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/"><Redirect to="/insights" /></Route>
        <Route path="/insights"><AppShell><LibraryContent /></AppShell></Route>
        <Route path="/insights/:id">
          {(p) => ORDER.includes(p.id) ? <InsightCardPage id={p.id} /> : <AppShell><NotFoundPage /></AppShell>}
        </Route>
        <Route path="/digest"><AppShell><DigestPage /></AppShell></Route>
        <Route path="/digest/scheduled"><AppShell><ScheduledPage /></AppShell></Route>
        <Route path="/landscape"><AppShell><LandscapePage /></AppShell></Route>
        <Route path="/health"><AppShell><HealthPage /></AppShell></Route>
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
