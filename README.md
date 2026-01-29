# ReserveApp - Système de réservation en ligne

Application complète de réservation de ressources avec authentification sécurisée et notifications email.

## Stack technique

### Frontend
- **React 18** avec TypeScript
- **Vite** pour le build
- **TanStack Query** (React Query) pour la gestion des données serveur
- **React Router v6** pour la navigation
- **Clerk** pour l'authentification (magic link, 2FA)
- **CSS Modules** pour le styling

### Backend
- **Node.js** avec Express
- **Prisma** ORM avec SQLite (dev) ou PostgreSQL (prod)
- **Nodemailer** pour l'envoi d'emails

## Structure du projet

```
tp6/
├── backend/                 # API Node.js/Express
│   ├── prisma/
│   │   └── schema.prisma    # Schéma de base de données
│   ├── src/
│   │   ├── routes/          # Routes API
│   │   ├── services/        # Services (email)
│   │   ├── middleware/      # Middlewares (auth)
│   │   ├── index.ts         # Point d'entrée
│   │   └── seed.ts          # Données initiales
│   └── package.json
├── src/                     # Frontend React
│   ├── api/                 # Client API
│   ├── components/          # Composants React
│   ├── hooks/               # Hooks personnalisés
│   ├── pages/               # Pages de l'application
│   ├── types/               # Types TypeScript
│   └── App.tsx
├── docs/                    # Documentation
│   ├── 01-CONTRAT-API.md
│   ├── 02-ETATS-INTERFACE.md
│   └── 03-ARCHITECTURE-FRONTEND.md
└── docker-compose.yml       # Configuration Docker
```

## Lancement rapide

### 1. Configuration Clerk

1. Créez un compte sur [clerk.com](https://clerk.com)
2. Créez une application "ReserveApp"
3. Dans **Configure > Email, Phone, Username** :
   - Activez **"Email verification link"** (magic link)
   - Désactivez **"Password"**
4. Copiez votre `Publishable key` (commence par `pk_test_...`)
5. Créez `.env` à la racine :

```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_VOTRE_CLE_ICI
VITE_API_URL=http://localhost:3000/api
```

### 2. Backend

```bash
cd backend
npm install
npx prisma db push    # Créer la base de données
npm run db:seed       # Ajouter les données de test
npm run dev           # Démarrer l'API (port 3000)
```

### 3. Frontend

```bash
# À la racine du projet
npm install
npm run dev           # Démarrer le frontend (port 5173)
```

### 4. Accès

- **Frontend** : http://localhost:5173
- **API** : http://localhost:3000/api
- **MailDev** (si Docker) : http://localhost:1080

## Fonctionnalités

### Utilisateur standard
- ✅ Connexion via magic link (Clerk)
- ✅ Consultation des ressources disponibles
- ✅ Création de réservation
- ✅ Modification de réservation
- ✅ Annulation de réservation
- ✅ Historique des réservations
- ✅ Notifications email

### Administrateur
- ✅ Gestion des ressources (CRUD)
- ✅ Gestion de toutes les réservations
- ✅ Statistiques globales
- ✅ Notifications sur événements critiques

## API Endpoints

### Ressources
- `GET /api/resources` - Liste des ressources
- `GET /api/resources/:id` - Détail avec créneaux
- `POST /api/resources` - Créer (admin)
- `PUT /api/resources/:id` - Modifier (admin)
- `DELETE /api/resources/:id` - Supprimer (admin)

### Réservations
- `GET /api/reservations/me` - Mes réservations
- `GET /api/reservations/:id` - Détail
- `POST /api/reservations` - Créer + email
- `PUT /api/reservations/:id` - Modifier + email
- `DELETE /api/reservations/:id` - Annuler + email

### Admin
- `GET /api/admin/stats` - Statistiques
- `GET /api/admin/reservations` - Toutes les réservations

## Avec Docker (optionnel)

Si Docker Desktop est disponible :

```bash
docker-compose up -d
```

Cela démarre :
- Frontend (port 5173)
- Backend (port 3000)
- PostgreSQL (port 5432)
- MailDev (port 1080 pour l'UI, 1025 pour SMTP)

## États de l'interface

Chaque action réseau gère les états :
- **Chargement** : Spinner animé
- **Succès** : Affichage des données + toast
- **Erreur** : Message explicite + retry
- **Données vides** : Message informatif

## Notifications email

Les emails sont envoyés automatiquement lors de :
- Création de réservation (utilisateur + admin)
- Modification de réservation (utilisateur)
- Annulation de réservation (utilisateur)

En développement sans SMTP, les emails sont loggés dans la console du backend.
