import { onAuthStateChanged, type User } from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import { AdminAuth } from './components/AdminAuth';
import { AdminDashboard } from './components/AdminDashboard';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicHome } from './components/PublicHome';
import { ToastProvider } from './components/ToastProvider';
import { DEFAULT_AGENTS, DEFAULT_BANNERS, DEFAULT_LINKS, DEFAULT_SETTINGS } from './data/defaults';
import { auth } from './lib/firebase';
import { fetchAdminDashboardData, fetchPublicSiteData } from './lib/siteService';
import type { AdminDashboardData, PublicSiteData } from './types/site';

type RoutePath = '/' | '/admin' | '/auth';

function parseRoutePath(pathname: string): RoutePath {
  if (pathname.startsWith('/admin')) return '/admin';
  if (pathname.startsWith('/auth')) return '/auth';
  return '/';
}

function AppContent() {
  const [route, setRoute] = useState<RoutePath>(() => parseRoutePath(window.location.pathname));
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const [publicData, setPublicData] = useState<PublicSiteData>({
    settings: DEFAULT_SETTINGS,
    agents: DEFAULT_AGENTS,
    banners: DEFAULT_BANNERS,
    links: DEFAULT_LINKS,
    quizzes: [],
  });
  const [adminData, setAdminData] = useState<AdminDashboardData | null>(null);
  const [loadingAdmin, setLoadingAdmin] = useState(false);

  const navigate = useCallback((to: RoutePath) => {
    if (window.location.pathname !== to) {
      window.history.pushState({}, '', to);
    }
    setRoute(to);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRoutePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const loadPublic = useCallback(async () => {
    const data = await fetchPublicSiteData();
    setPublicData(data);
    document.title = data.settings.hero_title;
  }, []);

  const loadAdmin = useCallback(async () => {
    setLoadingAdmin(true);
    try {
      const data = await fetchAdminDashboardData();
      setAdminData(data);
      if (data.isAdmin) {
        await loadPublic();
      }
    } finally {
      setLoadingAdmin(false);
    }
  }, [loadPublic]);

  useEffect(() => {
    if (route === '/') {
      void loadPublic();
    }
  }, [route, loadPublic]);

  useEffect(() => {
    if (!authReady) return;
    if (route === '/admin') {
      if (!user) {
        navigate('/auth');
      } else {
        void loadAdmin();
      }
    }
  }, [authReady, route, user, navigate, loadAdmin]);

  if (route === '/auth') {
    return (
      <AdminAuth
        onSuccess={() => navigate('/admin')}
        onBackHome={() => navigate('/')}
      />
    );
  }

  if (route === '/admin') {
    if (!authReady || loadingAdmin || !adminData) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-cream text-ink">
          <div className="rounded-2xl border border-border bg-card px-6 py-4 text-sm font-semibold shadow-sm">
            এডমিন প্যানেল লোড হচ্ছে...
          </div>
        </div>
      );
    }
    return (
      <AdminDashboard
        data={adminData}
        onRefresh={loadAdmin}
        onNavigateHome={() => navigate('/')}
        onLoggedOut={() => {
          setAdminData(null);
          navigate('/auth');
        }}
      />
    );
  }

  return <PublicHome data={publicData} onNavigate={navigate} />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </ErrorBoundary>
  );
}
