import { useState } from 'react';
import { useAllReservations, useCancelReservation } from '../../hooks/useReservations';
import { useToast } from '../../context/ToastContext';
import { LoadingSpinner, ErrorMessage, EmptyState } from '../../components/ui';
import './AdminReservationsPage.css';

const statusLabels = {
  active: 'Active',
  modified: 'Modifiée',
  cancelled: 'Annulée',
  past: 'Passée',
};

export function AdminReservationsPage() {
  const { data: reservations, isLoading, error, refetch } = useAllReservations();
  const cancelReservation = useCancelReservation();
  const { showToast } = useToast();
  const [cancelId, setCancelId] = useState<string | null>(null);

  const handleCancel = async () => {
    if (!cancelId) return;
    try {
      await cancelReservation.mutateAsync(cancelId);
      showToast('Réservation annulée', 'success');
      setCancelId(null);
    } catch {
      showToast('Erreur lors de l\'annulation', 'error');
    }
  };

  return (
    <div className="admin-reservations">
      <header className="admin-reservations__header">
        <h1>Gestion des réservations</h1>
        <p>Toutes les réservations du système</p>
      </header>

      {isLoading && <LoadingSpinner message="Chargement..." />}

      {error && (
        <ErrorMessage message="Erreur lors du chargement" onRetry={refetch} />
      )}

      {!isLoading && !error && (!reservations || reservations.length === 0) && (
        <EmptyState message="Aucune réservation" />
      )}

      {!isLoading && !error && reservations && reservations.length > 0 && (
        <div className="admin-reservations__table-wrapper">
          <table className="admin-reservations__table">
            <thead>
              <tr>
                <th>Utilisateur</th>
                <th>Ressource</th>
                <th>Date</th>
                <th>Horaire</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map(reservation => (
                <tr key={reservation.id}>
                  <td>{reservation.userName}</td>
                  <td>{reservation.resourceName}</td>
                  <td>
                    {new Date(reservation.date).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </td>
                  <td>{reservation.startTime} - {reservation.endTime}</td>
                  <td>
                    <span className={`admin-reservations__status ${reservation.status}`}>
                      {statusLabels[reservation.status]}
                    </span>
                  </td>
                  <td>
                    {(reservation.status === 'active' || reservation.status === 'modified') && (
                      <button
                        className="admin-reservations__btn admin-reservations__btn--danger"
                        onClick={() => setCancelId(reservation.id)}
                      >
                        Annuler
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {cancelId && (
        <div className="admin-reservations__modal-overlay">
          <div className="admin-reservations__modal">
            <h2>Annuler cette réservation ?</h2>
            <p>L'utilisateur sera notifié par email.</p>
            <div className="admin-reservations__modal-actions">
              <button
                className="admin-reservations__btn"
                onClick={() => setCancelId(null)}
              >
                Non
              </button>
              <button
                className="admin-reservations__btn admin-reservations__btn--danger"
                onClick={handleCancel}
                disabled={cancelReservation.isPending}
              >
                {cancelReservation.isPending ? 'Annulation...' : 'Oui, annuler'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
