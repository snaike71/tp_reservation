import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ClerkProvider, SignedIn, SignedOut, RedirectToSignIn, useAuth, useUser } from '@clerk/clerk-react';
import { ToastProvider } from './context';
import { Layout } from './components/layout';
import { setAuthHeaders, clearAuthHeaders } from './api';
import { useIsAdmin } from './hooks';
import {
  LandingPage,
  LoginPage,
  DashboardPage,
  ResourcesListPage,
  ResourceDetailPage,
  ReservationFormPage,
  ReservationsHistoryPage,
  ReservationDetailPage,
  ReservationEditPage,
  ProfilePage,
  AdminDashboardPage,
  AdminResourcesPage,
  AdminReservationsPage,
  ErrorPage,
} from './pages';

const CLERK_PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
    },
  },
});

// Composant pour configurer les headers d'auth
function AuthHeadersProvider({ children }: { children: React.ReactNode }) {
  const { user, isLoaded } = useUser();
  const [headersReady, setHeadersReady] = useState(false);

  useEffect(() => {
    if (isLoaded && user) {
      setAuthHeaders({
        id: user.id,
        email: user.primaryEmailAddress?.emailAddress || '',
        firstName: user.firstName,
        lastName: user.lastName,
      });
      setHeadersReady(true);
    } else if (isLoaded && !user) {
      clearAuthHeaders();
      setHeadersReady(true);
    }
  }, [user, isLoaded]);

  // Attendre que les headers soient configurés avant de rendre les enfants
  if (!headersReady) {
    return <div className="loading-page">Chargement...</div>;
  }

  return <>{children}</>;
}

// Composant pour protéger les routes authentifiées
function ProtectedRoute() {
  return (
    <>
      <SignedIn>
        <AuthHeadersProvider>
          <Outlet />
        </AuthHeadersProvider>
      </SignedIn>
      <SignedOut>
        <RedirectToSignIn />
      </SignedOut>
    </>
  );
}

// Composant pour les routes publiques
function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  const { isSignedIn, isLoaded } = useAuth();
  
  if (!isLoaded) {
    return <div className="loading-page">Chargement...</div>;
  }
  
  if (isSignedIn) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{children}</>;
}

// Composant pour protéger les routes admin
function AdminRoute() {
  const { isAdmin, isLoading } = useIsAdmin();
  
  if (isLoading) {
    return <div className="loading-page">Chargement...</div>;
  }
  
  if (!isAdmin) {
    return <Navigate to="/error/403" replace />;
  }
  
  return <Outlet />;
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Pages publiques */}
        <Route path="/" element={
          <PublicOnlyRoute>
            <LandingPage />
          </PublicOnlyRoute>
        } />
        <Route path="/login" element={
          <PublicOnlyRoute>
            <LoginPage />
          </PublicOnlyRoute>
        } />

        {/* Pages authentifiées avec Layout */}
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/resources" element={<ResourcesListPage />} />
            <Route path="/resources/:id" element={<ResourceDetailPage />} />
            <Route path="/reservations" element={<ReservationsHistoryPage />} />
            <Route path="/reservations/new" element={<ReservationFormPage />} />
            <Route path="/reservations/:id" element={<ReservationDetailPage />} />
            <Route path="/reservations/:id/edit" element={<ReservationEditPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            
            {/* Routes admin protégées */}
            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin/resources" element={<AdminResourcesPage />} />
              <Route path="/admin/reservations" element={<AdminReservationsPage />} />
            </Route>
          </Route>
        </Route>

        {/* Pages d'erreur */}
        <Route path="/error/:code" element={<ErrorPage />} />
        <Route path="*" element={<Navigate to="/error/404" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

function App() {
  if (!CLERK_PUBLISHABLE_KEY) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', fontFamily: 'system-ui' }}>
        <h1>⚠️ Configuration Clerk requise</h1>
        <p>Ajoutez votre clé Clerk dans le fichier <code>.env</code> :</p>
        <pre style={{ background: '#f1f5f9', padding: '1rem', borderRadius: '8px', display: 'inline-block' }}>
          VITE_CLERK_PUBLISHABLE_KEY=pk_test_votre_cle_ici
        </pre>
      </div>
    );
  }

  return (
    <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY}>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

export default App;
