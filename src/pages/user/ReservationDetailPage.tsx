import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useReservation, useCancelReservation } from '../../hooks/useReservations';
import { useToast } from '../../context/ToastContext';
import { LoadingSpinner, ErrorMessage } from '../../components/ui';
import './ReservationDetailPage.css';

const statusLabels = {
  active: 'Active',
  modified: 'Modifiée',
  cancelled: 'Annulée',
  past: 'Passée',
};

const statusColors = {
  active: '#10b981',
  modified: '#f59e0b',
  cancelled: '#ef4444',
  past: '#94a3b8',
};

export function ReservationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [showCancelModal, setShowCancelModal] = useState(false);

  const { data: reservation, isLoading, error, refetch } = useReservation(id);
  const cancelReservation = useCancelReservation();

  const handleCancel = async () => {
    if (!id) return;
    try {
      await cancelReservation.mutateAsync(id);
      showToast('Réservation annulée', 'success');
      setShowCancelModal(false);
    } catch (err: any) {
      showToast(err?.error?.message || 'Erreur lors de l\'annulation', 'error');
    }
  };

  if (isLoading) {
    return (
      <div className="reservation-detail">
        <LoadingSpinner message="Chargement..." />
      </div>
    );
  }

  if (error || !reservation) {
    return (
      <div className="reservation-detail">
        <ErrorMessage
          message="Cette réservation n'existe pas"
          onRetry={refetch}
        />
        <Link to="/reservations" className="reservation-detail__back">
          ← Retour à mes réservations
        </Link>
      </div>
    );
  }

  const canModify = reservation.status === 'active' || reservation.status === 'modified';

  return (
    <div className="reservation-detail">
      <Link to="/reservations" className="reservation-detail__back">
        ← Retour à mes réservations
      </Link>

      <div className="reservation-detail__card">
        <div className="reservation-detail__header">
          <h1 className="reservation-detail__title">{reservation.resourceName}</h1>
          <span 
            className="reservation-detail__status"
            style={{ backgroundColor: statusColors[reservation.status] }}
          >
            {statusLabels[reservation.status]}
          </span>
        </div>

        {reservation.title && (
          <p className="reservation-detail__subtitle">{reservation.title}</p>
        )}

        <div className="reservation-detail__info">
          <div className="reservation-detail__info-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span>
              {new Date(reservation.date).toLocaleDateString('fr-FR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })}
            </span>
          </div>
          <div className="reservation-detail__info-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span>{reservation.startTime} - {reservation.endTime}</span>
          </div>
          <div className="reservation-detail__info-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
            <span>
              Créée le {new Date(reservation.createdAt).toLocaleDateString('fr-FR')}
            </span>
          </div>
          {reservation.modifiedAt && (
            <div className="reservation-detail__info-item">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              <span>
                Modifiée le {new Date(reservation.modifiedAt).toLocaleDateString('fr-FR')}
              </span>
            </div>
          )}
        </div>

        {canModify && (
          <div className="reservation-detail__actions">
            <Link 
              to={`/reservations/${id}/edit`} 
              className="reservation-detail__btn reservation-detail__btn--edit"
            >
              Modifier
            </Link>
            <button
              className="reservation-detail__btn reservation-detail__btn--cancel"
              onClick={() => setShowCancelModal(true)}
            >
              Annuler
            </button>
          </div>
        )}
      </div>

      {showCancelModal && (
        <div className="reservation-detail__modal-overlay">
          <div className="reservation-detail__modal">
            <h2>Annuler cette réservation ?</h2>
            <p>Cette action est irréversible. Un email de confirmation vous sera envoyé.</p>
            <div className="reservation-detail__modal-actions">
              <button
                className="reservation-detail__btn"
                onClick={() => setShowCancelModal(false)}
              >
                Non, garder
              </button>
              <button
                className="reservation-detail__btn reservation-detail__btn--cancel"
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
