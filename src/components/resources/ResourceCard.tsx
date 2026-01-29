import { Resource } from '../../types';
import './ResourceCard.css';

interface ResourceCardProps {
  resource: Resource;
}

export function ResourceCard({ resource }: ResourceCardProps) {
  return (
    <div className="resource-card">
      <div className="resource-card__header">
        <h3 className="resource-card__title">{resource.name}</h3>
        {resource.isActive ? (
          <span className="resource-card__badge resource-card__badge--available">
            Disponible
          </span>
        ) : (
          <span className="resource-card__badge resource-card__badge--unavailable">
            Indisponible
          </span>
        )}
      </div>
      <p className="resource-card__description">{resource.description}</p>
      <div className="resource-card__meta">
        <div className="resource-card__meta-item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          <span>{resource.capacity} pers.</span>
        </div>
        <div className="resource-card__meta-item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <span>{resource.availability.startTime} - {resource.availability.endTime}</span>
        </div>
      </div>
      <div className="resource-card__action">
        <span>Voir les disponibilités →</span>
      </div>
    </div>
  );
}
