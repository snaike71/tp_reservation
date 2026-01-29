import { Reservation } from '../../types';
import './ReservationCard.css';

interface ReservationCardProps {
  reservation: Reservation;
}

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

export function ReservationCard({ reservation }: ReservationCardProps) {
  return (
    <div className={`reservation-card ${reservation.status === 'cancelled' ? 'cancelled' : ''}`}>
      <div className="reservation-card__main">
        <div className="reservation-card__info">
          <h3 className="reservation-card__resource">{reservation.resourceName}</h3>
          {reservation.title && (
            <p className="reservation-card__title">{reservation.title}</p>
          )}
          <div className="reservation-card__datetime">
            <span>
              {new Date(reservation.date).toLocaleDateString('fr-FR', {
                weekday: 'short',
                day: 'numeric',
                month: 'short'
              })}
            </span>
            <span>•</span>
            <span>{reservation.startTime} - {reservation.endTime}</span>
          </div>
        </div>
        <div className="reservation-card__status">
          <span 
            className="reservation-card__badge"
            style={{ backgroundColor: statusColors[reservation.status] }}
          >
            {statusLabels[reservation.status]}
          </span>
        </div>
      </div>
      <div className="reservation-card__action">
        <span>Voir détails →</span>
      </div>
    </div>
  );
}
