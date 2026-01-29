import { Link, useParams } from 'react-router-dom';
import './ErrorPage.css';

const errorConfig = {
  '401': {
    title: 'Connexion requise',
    message: 'Vous devez être connecté pour accéder à cette page.',
    icon: (
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
    action: { label: 'Se connecter', link: '/login' },
  },
  '403': {
    title: 'Accès non autorisé',
    message: "Vous n'avez pas les droits nécessaires pour accéder à cette page.",
    icon: (
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
      </svg>
    ),
    action: { label: "Retour à l'accueil", link: '/dashboard' },
  },
  '404': {
    title: 'Page introuvable',
    message: "La page que vous recherchez n'existe pas ou a été déplacée.",
    icon: (
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
        <line x1="8" y1="11" x2="14" y2="11" />
      </svg>
    ),
    action: { label: "Retour à l'accueil", link: '/dashboard' },
  },
  '500': {
    title: 'Erreur serveur',
    message: 'Une erreur inattendue est survenue. Veuillez réessayer.',
    icon: (
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
    ),
    action: { label: 'Réessayer', link: '/' },
  },
};

export function ErrorPage() {
  const { code } = useParams<{ code: string }>();
  const config = errorConfig[code as keyof typeof errorConfig] || errorConfig['404'];

  return (
    <div className="error-page">
      <div className="error-page__content">
        <div className="error-page__icon">{config.icon}</div>
        <h1 className="error-page__code">{code || '404'}</h1>
        <h2 className="error-page__title">{config.title}</h2>
        <p className="error-page__message">{config.message}</p>
        <Link to={config.action.link} className="error-page__btn">
          {config.action.label}
        </Link>
      </div>
    </div>
  );
}
