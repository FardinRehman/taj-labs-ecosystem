import { Suspense, lazy } from 'react';
import { AdminStoreProvider } from '../hooks/useAdminStore';
import { RouterProvider, useRouter } from './router';
import { PublicLayout } from '../public/PublicLayout';
import { Home } from '../public/Home';
import { ProjectPage, ProjectsPage } from '../public/Projects';
import { DownloadPage } from '../public/Download';
import { NotFoundPage, PrivacyPage, SupportPage, TermsPage } from '../public/Static';

// Admin Control Center (incl. Appwrite SDK) loads only on /admin routes.
const AdminApp = lazy(() => import('./AdminApp'));

function Routes() {
  const { path } = useRouter();
  const clean = path.length > 1 ? path.replace(/\/+$/, '') : path;

  if (clean === '/admin' || clean.startsWith('/admin/')) {
    return (
      <div className="h-full">
        <Suspense
          fallback={
            <div className="taj-atmosphere flex h-full items-center justify-center text-sm text-taj-muted">
              Loading Admin Control Center…
            </div>
          }
        >
          <AdminApp />
        </Suspense>
      </div>
    );
  }

  const projectMatch = clean.match(/^\/project\/([^/]+)$/);
  return (
    <PublicLayout>
      {clean === '/' && <Home />}
      {clean === '/projects' && <ProjectsPage />}
      {projectMatch && <ProjectPage slug={decodeURIComponent(projectMatch[1])} />}
      {clean === '/download' && <DownloadPage />}
      {clean === '/privacy' && <PrivacyPage />}
      {clean === '/terms' && <TermsPage />}
      {clean === '/support' && <SupportPage />}
      {!['/', '/projects', '/download', '/privacy', '/terms', '/support'].includes(clean) &&
        !projectMatch && <NotFoundPage />}
    </PublicLayout>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <AdminStoreProvider>
        <Routes />
      </AdminStoreProvider>
    </RouterProvider>
  );
}
