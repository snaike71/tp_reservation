import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useReservation, useUpdateReservation } from '../../hooks/useReservations';
import { useResource } from '../../hooks/useResources';
import { useToast } from '../../context/ToastContext';
import { LoadingSpinner, ErrorMessage } from '../../components/ui';
import { TimeSlotPicker } from '../../components/resources';
import './ReservationEditPage.css';

export function ReservationEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const { data: reservation, isLoading, error } = useReservation(id);
  const updateReservation = useUpdateReservation();

  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [title, setTitle] = useState('');

  // Charger les créneaux de la ressource pour la date sélectionnée
  const { data: resource, isLoading: loadingResource } = useResource(
    reservation?.resourceId,
    date || undefined
  );

  // Initialiser les valeurs quand la réservation est chargée
  useEffect(() => {
    if (reservation) {
      setDate(reservation.date);
      setStartTime(reservation.startTime);
      setEndTime(reservation.endTime);
      setTitle(reservation.title || '');
    }
  }, [reservation]);

  const handleSlotSelect = (slot: { start: string; end: string }) => {
    setStartTime(slot.start);
    setEndTime(slot.end);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !date || !startTime || !endTime) return;

    try {
      await updateReservation.mutateAsync({
        id,
        data: { date, startTime, endTime, title: title || undefined },
      });
      showToast('Réservation modifiée !', 'success');
      navigate(`/reservations/${id}`);
    } catch (err: any) {
      showToast(err?.error?.message || 'Erreur lors de la modification', 'error');
    }
  };

  if (isLoading) {
    return (
      <div className="reservation-edit">
        <LoadingSpinner message="Chargement..." />
      </div>
    );
  }

  if (error || !reservation) {
    return (
      <div className="reservation-edit">
        <ErrorMessage message="Réservation non trouvée" />
        <Link to="/reservations" className="reservation-edit__back">
          ← Retour à mes réservations
        </Link>
      </div>
    );
  }

  if (reservation.status === 'cancelled' || reservation.status === 'past') {
    return (
      <div className="reservation-edit">
        <ErrorMessage message="Cette réservation ne peut pas être modifiée" />
        <Link to={`/reservations/${id}`} className="reservation-edit__back">
          ← Retour au détail
        </Link>
      </div>
    );
  }

  return (
    <div className="reservation-edit">
      <Link to={`/reservations/${id}`} className="reservation-edit__back">
        ← Retour au détail
      </Link>

      <h1 className="reservation-edit__title">Modifier la réservation</h1>

      <div className="reservation-edit__info">
        <strong>{reservation.resourceName}</strong>
      </div>

      <form className="reservation-edit__form" onSubmit={handleSubmit}>
        <div className="reservation-edit__section">
          <h2>Date et créneau</h2>

          <div className="reservation-edit__field">
            <label htmlFor="date">Date</label>
            <input
              type="date"
              id="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setStartTime('');
                setEndTime('');
              }}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          {date && (
            <>
              {loadingResource ? (
                <LoadingSpinner message="Chargement des créneaux..." />
              ) : resource ? (
                <div className="reservation-edit__slots">
                  <label>Créneaux disponibles</label>
                  <TimeSlotPicker
                    slots={resource.slots}
                    selectedStart={startTime}
                    onSelect={handleSlotSelect}
                  />
                </div>
              ) : null}
            </>
          )}

          {startTime && endTime && (
            <div className="reservation-edit__selected">
              Créneau sélectionné : <strong>{startTime} - {endTime}</strong>
            </div>
          )}
        </div>

        <div className="reservation-edit__section">
          <h2>Détails (optionnel)</h2>
          
          <div className="reservation-edit__field">
            <label htmlFor="title">Titre</label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Réunion d'équipe"
            />
          </div>
        </div>

        <div className="reservation-edit__actions">
          <Link to={`/reservations/${id}`} className="reservation-edit__btn reservation-edit__btn--cancel">
            Annuler
          </Link>
          <button
            type="submit"
            className="reservation-edit__btn reservation-edit__btn--submit"
            disabled={!date || !startTime || !endTime || updateReservation.isPending}
          >
            {updateReservation.isPending ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>
      </form>
    </div>
  );
}
