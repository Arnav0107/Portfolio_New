import { lazy, StrictMode, Suspense, useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { FEATURES } from './config/features';
import './index.css';

// Lazy-load 3D Room and Simple List view separately so `/list` never fetches Three.js
const LazyRoomApp = lazy(() => import('./App'));
const LazyListPage = lazy(() =>
  import('./list/ListPage').then((m) => ({ default: m.ListPage }))
);

function isListRoute(pathname: string): boolean {
  if (!FEATURES.listView) return false;
  return pathname === '/list' || pathname === '/list/';
}

function RouterShell() {
  const [pathname, setPathname] = useState(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    if (window.location.pathname === nextPath) return;
    window.history.pushState({}, '', nextPath);
    setPathname(nextPath);
    window.scrollTo(0, 0);
  }, []);

  return (
    <Suspense fallback={null}>
      {isListRoute(pathname) ? (
        <LazyListPage onEnterRoom={() => navigate('/')} />
      ) : (
        <LazyRoomApp onNavigate={navigate} />
      )}
    </Suspense>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterShell />
  </StrictMode>
);
