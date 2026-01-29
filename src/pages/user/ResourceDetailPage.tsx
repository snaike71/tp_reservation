import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useResource } from '../../hooks/useResources';
import { LoadingSpinner, ErrorMessage } from '../../components/ui';
import { TimeSlotPicker } from '../../components/resources';
import './ResourceDetailPage.css';

export function ResourceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  const { data: resource, isLoading, error, refetch } = useResource(id, selectedDate);

  const handleSlotSelect = (slot: { start: string; end: string }) => {
    navigate(`/reservations/new?resourceId=${id}&date=${selectedDate}&start=${slot.start}&end=${slot.end}`);
  };

  if (isLoading) {
    return (
      <div className="resource-detail">
        <LoadingSpinner message="Chargement de la ressource..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="resource-detail">
        <ErrorMessage 
          message="Cette ressource n'existe pas ou n'est plus disponible" 
          onRetry={refetch}
        />
        <Link to="/resources" className="resource-detail__back">
          ← Retour aux ressources
        </Link>
      </div>
    );
  }

  if (!resource) return null;

  return (
    <div className="resource-detail">
      <Link to="/resources" className="resource-detail__back">
        ← Retour aux ressources
      </Link>

      <div className="resource-detail__content">
        <div className="resource-detail__info">
          <h1 className="resource-detail__title">{resource.name}</h1>
          <p className="resource-detail__description">{resource.description}</p>
          
          <div className="resource-detail__meta">
            <div className="resource-detail__meta-item">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              <span>{resource.capacity} personnes max</span>
            </div>
            <div className="resource-detail__meta-item">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span>{resource.availability.startTime} - {resource.availability.endTime}</span>
            </div>
            <div className="resource-detail__meta-item">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span>{resource.availability.days.join(', ')}</span>
            </div>
          </div>

          <div className="resource-detail__rules">
            <h3>Règles de réservation</h3>
            <ul>
              <li>Durée minimum : {resource.rules.minDuration} minutes</li>
              <li>Durée maximum : {resource.rules.maxDuration} minutes</li>
            </ul>
          </div>
        </div>

        <div className="resource-detail__booking">
          <h2>Choisir un créneau</h2>
          
          <div className="resource-detail__date-picker">
            <label htmlFor="date">Date</label>
            <input
              type="date"
              id="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          <TimeSlotPicker
            slots={resource.slots}
            onSelect={handleSlotSelect}
          />
        </div>
      </div>
    </div>
  );
}
