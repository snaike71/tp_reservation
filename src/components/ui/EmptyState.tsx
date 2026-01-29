import { Link } from 'react-router-dom';
import './EmptyState.css';

interface EmptyStateProps {
  message: string;
  actionLabel?: string;
  actionLink?: string;
}

export function EmptyState({ message, actionLabel, actionLink }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
        <polyline points="13 2 13 9 20 9" />
      </svg>
      <p>{message}</p>
      {actionLabel && actionLink && (
        <Link to={actionLink} className="empty-state__action">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
