import { Link } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
import { useMyReservations } from '../../hooks/useReservations';
import { LoadingSpinner, ErrorMessage, EmptyState } from '../../components/ui';
import './DashboardPage.css';

export function DashboardPage() {
  const { user } = useUser();
  const { data: reservations, isLoading, error, refetch } = useMyReservations();

  const upcomingReservations = reservations
    ?.filter(r => r.status === 'active')
    .slice(0, 3) || [];

  const thisMonth = reservations?.filter(r => {
    const resDate = new Date(r.date);
    const now = new Date();
    return resDate.getMonth() === now.getMonth() && 
           resDate.getFullYear() === now.getFullYear();
  }).length || 0;

  const firstName = user?.firstName || 'Utilisateur';

  return (
    <div className="dashboard">
      <header className="dashboard__header">
        <div>
          <h1 className="dashboard__title">Bonjour, {firstName} 👋</h1>
          <p className="dashboard__subtitle">Voici un aperçu de vos réservations</p>
        </div>
        <Link to="/reservations/new" className="dashboard__new-btn">
          + Nouvelle réservation
        </Link>
      </header>

      <div className="dashboard__stats">
        <div className="dashboard__stat">
          <span className="dashboard__stat-value">{thisMonth}</span>
          <span className="dashboard__stat-label">Réservations ce mois</span>
        </div>
        <div className="dashboard__stat">
          <span className="dashboard__stat-value">{upcomingReservations.length}</span>
          <span className="dashboard__stat-label">À venir</span>
        </div>
      </div>

      <section className="dashboard__section">
        <div className="dashboard__section-header">
          <h2>Prochaines réservations</h2>
          <Link to="/reservations" className="dashboard__link">Voir tout →</Link>
        </div>

        {isLoading && <LoadingSpinner message="Chargement..." />}
        
        {error && (
          <ErrorMessage 
            message="Impossible de charger vos réservations" 
            onRetry={refetch} 
          />
        )}

        {!isLoading && !error && upcomingReservations.length === 0 && (
          <EmptyState
            message="Aucune réservation à venir"
            actionLabel="Réserver maintenant"
            actionLink="/reservations/new"
          />
        )}

        {!isLoading && !error && upcomingReservations.length > 0 && (
          <div className="dashboard__reservations">
            {upcomingReservations.map(reservation => (
              <Link 
                key={reservation.id}
                to={`/reservations/${reservation.id}`}
                className="dashboard__reservation"
              >
                <div className="dashboard__reservation-info">
                  <span className="dashboard__reservation-resource">
                    {reservation.resourceName}
                  </span>
                  <span className="dashboard__reservation-time">
                    {new Date(reservation.date).toLocaleDateString('fr-FR', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long'
                    })} • {reservation.startTime} - {reservation.endTime}
                  </span>
                  {reservation.title && (
                    <span className="dashboard__reservation-title">
                      {reservation.title}
                    </span>
                  )}
                </div>
                <span className="dashboard__reservation-arrow">→</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="dashboard__quick-actions">
        <h2>Accès rapides</h2>
        <div className="dashboard__actions">
          <Link to="/resources" className="dashboard__action">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
            </svg>
            <span>Voir les ressources</span>
          </Link>
          <Link to="/reservations" className="dashboard__action">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
            <span>Mes réservations</span>
          </Link>
          <Link to="/profile" className="dashboard__action">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <span>Mon profil</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
