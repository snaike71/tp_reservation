import { useUser, useClerk, UserButton } from '@clerk/clerk-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import './ProfilePage.css';

export function ProfilePage() {
  const { user } = useUser();
  const { signOut, openUserProfile } = useClerk();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Êtes-vous sûr de vouloir supprimer votre compte ? Cette action est irréversible.'
    );
    
    if (confirmed) {
      try {
        await user?.delete();
        showToast('Compte supprimé', 'success');
        navigate('/');
      } catch (error) {
        showToast('Erreur lors de la suppression', 'error');
      }
    }
  };

  const displayName = user?.firstName 
    ? `${user.firstName} ${user.lastName || ''}`.trim()
    : 'Utilisateur';

  const email = user?.emailAddresses?.[0]?.emailAddress || '';
  const createdAt = user?.createdAt 
    ? new Date(user.createdAt).toLocaleDateString('fr-FR')
    : '';

  const getInitials = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    return email[0]?.toUpperCase() || 'U';
  };

  const has2FA = user?.twoFactorEnabled || false;

  return (
    <div className="profile">
      <h1 className="profile__title">Mon profil</h1>

      <div className="profile__card">
        <div className="profile__avatar">
          {user?.imageUrl ? (
            <img src={user.imageUrl} alt={displayName} />
          ) : (
            getInitials()
          )}
        </div>
        <div className="profile__info">
          <h2>{displayName}</h2>
          <p>{email}</p>
          {createdAt && (
            <span className="profile__member-since">
              Membre depuis le {createdAt}
            </span>
          )}
        </div>
      </div>

      <div className="profile__section">
        <h3>Sécurité</h3>
        <div className="profile__security-item">
          <div>
            <strong>Double authentification (2FA)</strong>
            <p>Ajoutez une couche de sécurité supplémentaire à votre compte</p>
          </div>
          <span className={`profile__badge ${has2FA ? 'profile__badge--green' : 'profile__badge--gray'}`}>
            {has2FA ? 'Activé' : 'Désactivé'}
          </span>
        </div>
        <div className="profile__security-item">
          <div>
            <strong>Connexion par magic link</strong>
            <p>Votre compte utilise une connexion sécurisée sans mot de passe</p>
          </div>
          <span className="profile__badge profile__badge--green">Actif</span>
        </div>
      </div>

      <div className="profile__section">
        <h3>Gestion du compte</h3>
        <p className="profile__description">
          Gérez vos informations personnelles, votre email et vos paramètres de sécurité.
        </p>
        <button 
          className="profile__btn profile__btn--primary"
          onClick={() => openUserProfile()}
        >
          Gérer mon compte
        </button>
      </div>

      <div className="profile__section profile__section--danger">
        <h3>Zone danger</h3>
        <div className="profile__danger-item">
          <div>
            <strong>Supprimer mon compte</strong>
            <p>Cette action est irréversible. Toutes vos données seront supprimées.</p>
          </div>
          <button 
            className="profile__btn profile__btn--danger"
            onClick={handleDeleteAccount}
          >
            Supprimer
          </button>
        </div>
      </div>
    </div>
  );
}
