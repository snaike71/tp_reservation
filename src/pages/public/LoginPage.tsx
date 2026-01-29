import { SignIn } from '@clerk/clerk-react';
import { Link } from 'react-router-dom';
import './LoginPage.css';

export function LoginPage() {
  return (
    <div className="login">
      <div className="login__container">
        <Link to="/" className="login__back">
          ← Retour à l'accueil
        </Link>

        <div className="login__card">
          <div className="login__logo">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>

          <h1 className="login__title">Connexion</h1>
          <p className="login__subtitle">
            Connectez-vous avec votre email via un lien sécurisé
          </p>

          <div className="login__clerk">
            <SignIn 
              appearance={{
                elements: {
                  rootBox: 'clerk-root',
                  card: 'clerk-card',
                  formButtonPrimary: 'clerk-button',
                  formFieldInput: 'clerk-input',
                  footerAction: 'clerk-footer',
                }
              }}
              routing="path"
              path="/login"
              signUpUrl="/login"
              afterSignInUrl="/dashboard"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
