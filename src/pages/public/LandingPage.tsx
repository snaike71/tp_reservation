import { Link } from 'react-router-dom';
import './LandingPage.css';

export function LandingPage() {
  return (
    <div className="landing">
      <header className="landing__header">
        <div className="landing__logo">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span>ReserveApp</span>
        </div>
        <Link to="/login" className="landing__login-btn">
          Se connecter
        </Link>
      </header>

      <main className="landing__main">
        <div className="landing__hero">
          <h1 className="landing__title">
            Réservez vos ressources<br />
            <span>en toute simplicité</span>
          </h1>
          <p className="landing__subtitle">
            Gérez vos réservations de salles, équipements et créneaux 
            depuis une plateforme unique et sécurisée.
          </p>
          <div className="landing__cta">
            <Link to="/login" className="landing__btn landing__btn--primary">
              Commencer maintenant
            </Link>
          </div>
        </div>

        <div className="landing__features">
          <div className="landing__feature">
            <div className="landing__feature-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </div>
            <h3>Sécurisé</h3>
            <p>Connexion par magic link, sans mot de passe à retenir</p>
          </div>
          <div className="landing__feature">
            <div className="landing__feature-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            <h3>Temps réel</h3>
            <p>Vérification instantanée des disponibilités</p>
          </div>
          <div className="landing__feature">
            <div className="landing__feature-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            </div>
            <h3>Notifications</h3>
            <p>Confirmations et rappels par email automatiques</p>
          </div>
        </div>
      </main>

      <footer className="landing__footer">
        <p>© 2024 ReserveApp - Système de réservation en ligne</p>
      </footer>
    </div>
  );
}
