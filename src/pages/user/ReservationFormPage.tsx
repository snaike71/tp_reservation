import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useResources, useResource } from '../../hooks/useResources';
import { useCreateReservation } from '../../hooks/useReservations';
import { useToast } from '../../context/ToastContext';
import { LoadingSpinner, ErrorMessage } from '../../components/ui';
import { TimeSlotPicker } from '../../components/resources';
import './ReservationFormPage.css';

export function ReservationFormPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const initialResourceId = searchParams.get('resourceId') || '';
  const initialDate = searchParams.get('date') || new Date().toISOString().split('T')[0];
  const initialStart = searchParams.get('start') || '';
  const initialEnd = searchParams.get('end') || '';

  const [resourceId, setResourceId] = useState(initialResourceId);
  const [date, setDate] = useState(initialDate);
  const [startTime, setStartTime] = useState(initialStart);
  const [endTime, setEndTime] = useState(initialEnd);
  const [title, setTitle] = useState('');

  const { data: resources, isLoading: loadingResources } = useResources(true);
  const { data: resource, isLoading: loadingResource } = useResource(resourceId || undefined, date);
  const createReservation = useCreateReservation();

  // Update slot selection when clicking on a slot
  const handleSlotSelect = (slot: { start: string; end: string }) => {
    setStartTime(slot.start);
    setEndTime(slot.end);
  };

  const isValid = resourceId && date && startTime && endTime;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    try {
      await createReservation.mutateAsync({
        resourceId,
        date,
        startTime,
        endTime,
        title: title || undefined,
      });
      showToast('Réservation confirmée !', 'success');
      navigate('/reservations');
    } catch (err: any) {
      const message = err?.error?.message || 'Erreur lors de la réservation';
      showToast(message, 'error');
    }
  };

  return (
    <div className="reservation-form">
      <Link to="/resources" className="reservation-form__back">
        ← Retour aux ressources
      </Link>

      <h1 className="reservation-form__title">Nouvelle réservation</h1>

      <form className="reservation-form__form" onSubmit={handleSubmit}>
        <div className="reservation-form__section">
          <h2>1. Choisir une ressource</h2>
          
          {loadingResources ? (
            <LoadingSpinner message="Chargement..." />
          ) : (
            <div className="reservation-form__field">
              <label htmlFor="resource">Ressource</label>
              <select
                id="resource"
                value={resourceId}
                onChange={(e) => {
                  setResourceId(e.target.value);
                  setStartTime('');
                  setEndTime('');
                }}
              >
                <option value="">Sélectionner une ressource</option>
                {resources?.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {resourceId && (
          <div className="reservation-form__section">
            <h2>2. Choisir la date et le créneau</h2>

            <div className="reservation-form__field">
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

            {loadingResource ? (
              <LoadingSpinner message="Chargement des créneaux..." />
            ) : resource ? (
              <div className="reservation-form__slots">
                <label>Créneaux disponibles</label>
                <TimeSlotPicker
                  slots={resource.slots}
                  selectedStart={startTime}
                  onSelect={handleSlotSelect}
                />
              </div>
            ) : null}

            {startTime && endTime && (
              <div className="reservation-form__selected">
                Créneau sélectionné : <strong>{startTime} - {endTime}</strong>
              </div>
            )}
          </div>
        )}

        {startTime && endTime && (
          <div className="reservation-form__section">
            <h2>3. Détails (optionnel)</h2>
            
            <div className="reservation-form__field">
              <label htmlFor="title">Titre de la réservation</label>
              <input
                type="text"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Réunion d'équipe"
              />
            </div>
          </div>
        )}

        <div className="reservation-form__actions">
          <button
            type="submit"
            className="reservation-form__submit"
            disabled={!isValid || createReservation.isPending}
          >
            {createReservation.isPending ? (
              <>
                <span className="reservation-form__spinner" />
                Réservation en cours...
              </>
            ) : (
              'Confirmer la réservation'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
