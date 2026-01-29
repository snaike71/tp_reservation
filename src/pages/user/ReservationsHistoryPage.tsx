import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMyReservations } from '../../hooks/useReservations';
import { LoadingSpinner, ErrorMessage, EmptyState } from '../../components/ui';
import { ReservationCard } from '../../components/reservations';
import './ReservationsHistoryPage.css';

type FilterStatus = 'all' | 'active' | 'modified' | 'past' | 'cancelled';

export function ReservationsHistoryPage() {
  const [filter, setFilter] = useState<FilterStatus>('all');
  const { data: reservations, isLoading, error, refetch } = useMyReservations();

  const filteredReservations = reservations?.filter(r => {
    if (filter === 'all') return true;
    return r.status === filter;
  }) || [];

  const counts = {
    all: reservations?.length || 0,
    active: reservations?.filter(r => r.status === 'active').length || 0,
    modified: reservations?.filter(r => r.status === 'modified').length || 0,
    past: reservations?.filter(r => r.status === 'past').length || 0,
    cancelled: reservations?.filter(r => r.status === 'cancelled').length || 0,
  };

  return (
    <div className="reservations-history">
      <header className="reservations-history__header">
        <div>
          <h1 className="reservations-history__title">Mes réservations</h1>
          <p className="reservations-history__subtitle">
            Historique et gestion de vos réservations
          </p>
        </div>
        <Link to="/reservations/new" className="reservations-history__new-btn">
          + Nouvelle réservation
        </Link>
      </header>

      <div className="reservations-history__filters">
        <button
          className={`reservations-history__filter ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          Toutes ({counts.all})
        </button>
        <button
          className={`reservations-history__filter ${filter === 'active' ? 'active' : ''}`}
          onClick={() => setFilter('active')}
        >
          Actives ({counts.active})
        </button>
        <button
          className={`reservations-history__filter ${filter === 'past' ? 'active' : ''}`}
          onClick={() => setFilter('past')}
        >
          Passées ({counts.past})
        </button>
        <button
          className={`reservations-history__filter ${filter === 'cancelled' ? 'active' : ''}`}
          onClick={() => setFilter('cancelled')}
        >
          Annulées ({counts.cancelled})
        </button>
      </div>

      {isLoading && <LoadingSpinner message="Chargement de vos réservations..." />}

      {error && (
        <ErrorMessage
          message="Impossible de charger vos réservations"
          onRetry={refetch}
        />
      )}

      {!isLoading && !error && filteredReservations.length === 0 && (
        <EmptyState
          message={filter === 'all' 
            ? "Vous n'avez pas encore de réservation"
            : `Aucune réservation ${filter === 'active' ? 'active' : filter === 'past' ? 'passée' : 'annulée'}`
          }
          actionLabel={filter === 'all' ? 'Faire une réservation' : undefined}
          actionLink={filter === 'all' ? '/reservations/new' : undefined}
        />
      )}

      {!isLoading && !error && filteredReservations.length > 0 && (
        <div className="reservations-history__list">
          {filteredReservations.map(reservation => (
            <Link 
              key={reservation.id} 
              to={`/reservations/${reservation.id}`}
              className="reservations-history__link"
            >
              <ReservationCard reservation={reservation} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
