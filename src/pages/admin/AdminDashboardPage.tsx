import { Link } from 'react-router-dom';
import { useAdminStats } from '../../hooks/useAdmin';
import { LoadingSpinner, ErrorMessage } from '../../components/ui';
import './AdminDashboardPage.css';

export function AdminDashboardPage() {
  const { data: stats, isLoading, error, refetch } = useAdminStats();

  if (isLoading) {
    return (
      <div className="admin-dashboard">
        <LoadingSpinner message="Chargement des statistiques..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-dashboard">
        <ErrorMessage message="Erreur lors du chargement" onRetry={refetch} />
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <header className="admin-dashboard__header">
        <h1>Dashboard Administrateur</h1>
        <p>Vue d'ensemble du système de réservation</p>
      </header>

      <div className="admin-dashboard__stats">
        <div className="admin-dashboard__stat">
          <span className="admin-dashboard__stat-value">{stats?.totalReservations || 0}</span>
          <span className="admin-dashboard__stat-label">Réservations totales</span>
        </div>
        <div className="admin-dashboard__stat">
          <span className="admin-dashboard__stat-value admin-dashboard__stat-value--green">
            {stats?.activeReservations || 0}
          </span>
          <span className="admin-dashboard__stat-label">Actives</span>
        </div>
        <div className="admin-dashboard__stat">
          <span className="admin-dashboard__stat-value admin-dashboard__stat-value--red">
            {stats?.cancelledReservations || 0}
          </span>
          <span className="admin-dashboard__stat-label">Annulées</span>
        </div>
        <div className="admin-dashboard__stat">
          <span className="admin-dashboard__stat-value">{stats?.totalUsers || 0}</span>
          <span className="admin-dashboard__stat-label">Utilisateurs</span>
        </div>
      </div>

      <div className="admin-dashboard__widgets">
        <div className="admin-dashboard__widget">
          <h2>Cette semaine</h2>
          <div className="admin-dashboard__widget-content">
            <span className="admin-dashboard__big-number">{stats?.reservationsThisWeek || 0}</span>
            <span>nouvelles réservations</span>
          </div>
        </div>

        <div className="admin-dashboard__widget">
          <h2>Ressource populaire</h2>
          <div className="admin-dashboard__widget-content">
            {stats?.mostUsedResource ? (
              <>
                <span className="admin-dashboard__resource-name">
                  {stats.mostUsedResource.name}
                </span>
                <span>{stats.mostUsedResource.count} réservations</span>
              </>
            ) : (
              <span className="admin-dashboard__empty">Aucune donnée</span>
            )}
          </div>
        </div>
      </div>

      <div className="admin-dashboard__actions">
        <h2>Actions rapides</h2>
        <div className="admin-dashboard__action-grid">
          <Link to="/admin/resources" className="admin-dashboard__action">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
            </svg>
            <span>Gérer les ressources</span>
          </Link>
          <Link to="/admin/reservations" className="admin-dashboard__action">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span>Gérer les réservations</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
