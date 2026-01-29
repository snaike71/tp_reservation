# ARCHITECTURE FRONTEND
## Système de Réservation en Ligne

---

## Environnement Docker

Le projet utilise Docker pour garantir un environnement de développement cohérent.

### Services

```yaml
services:
  frontend:     # Application React (Vite)
    port: 5173
  
  backend:      # API Node.js/Express (à venir)
    port: 3000
  
  db:           # Base de données PostgreSQL
    port: 5432
  
  maildev:      # Serveur mail de test
    port: 1080 (UI) / 1025 (SMTP)
```

### Commandes

```bash
# Démarrer l'environnement
docker-compose up -d

# Voir les logs
docker-compose logs -f frontend

# Arrêter
docker-compose down
```

---

## Structure des pages

```
/ (racine)
│
├── Pages publiques
│   ├── /                         → Landing page
│   └── /login                    → Connexion magic link
│
├── Pages utilisateur (auth requise)
│   ├── /dashboard                → Dashboard utilisateur
│   ├── /resources                → Liste des ressources
│   ├── /resources/:id            → Détail ressource
│   ├── /reservations/new         → Créer réservation
│   ├── /reservations             → Historique réservations
│   ├── /reservations/:id         → Détail réservation
│   ├── /reservations/:id/edit    → Modifier réservation
│   └── /profile                  → Profil & sécurité
│
├── Pages admin (auth + rôle admin)
│   ├── /admin                    → Dashboard admin
│   ├── /admin/resources          → Gestion ressources
│   └── /admin/reservations       → Gestion réservations
│
└── Pages système
    ├── /401                      → Non authentifié
    ├── /403                      → Non autorisé
    ├── /404                      → Page non trouvée
    └── /500                      → Erreur serveur
```

**Total : 14 pages**

---

## Composants principaux

### Layout
- `App.tsx` : Racine avec providers (Clerk, Query, Router)
- `RootLayout.tsx` : Layout avec navigation conditionnelle
- `PublicLayout.tsx` : Layout pages publiques (header minimal)
- `AuthLayout.tsx` : Layout pages authentifiées (sidebar/navbar)
- `AdminLayout.tsx` : Layout pages admin

### Pages
- `LandingPage.tsx`
- `LoginPage.tsx`
- `DashboardPage.tsx`
- `ResourcesListPage.tsx`
- `ResourceDetailPage.tsx`
- `ReservationFormPage.tsx`
- `ReservationsHistoryPage.tsx`
- `ReservationDetailPage.tsx`
- `ReservationEditPage.tsx`
- `ProfilePage.tsx`
- `AdminDashboardPage.tsx`
- `AdminResourcesPage.tsx`
- `AdminReservationsPage.tsx`
- `ErrorPage.tsx` (401, 403, 404, 500)

### Composants réutilisables

#### UI de base
- `Button.tsx` : Bouton avec variantes
- `Input.tsx` : Champ de saisie
- `Select.tsx` : Sélecteur
- `Modal.tsx` : Modale
- `Badge.tsx` : Badge de statut
- `Card.tsx` : Carte container
- `Table.tsx` : Tableau avec tri/pagination
- `Skeleton.tsx` : Placeholder de chargement

#### Feedback
- `Toast.tsx` : Notification toast
- `LoadingSpinner.tsx` : Spinner de chargement
- `ErrorMessage.tsx` : Message d'erreur
- `EmptyState.tsx` : État vide

#### Métier
- `ResourceCard.tsx` : Carte ressource
- `ReservationCard.tsx` : Carte réservation
- `TimeSlotPicker.tsx` : Sélecteur de créneaux
- `DatePicker.tsx` : Sélecteur de date
- `StatsWidget.tsx` : Widget statistique (admin)

---

## Authentification (Clerk)

### Configuration
```typescript
// Clerk gère :
// - Magic link (inscription/connexion)
// - Sessions sécurisées
// - 2FA
// - Profil utilisateur
```

### Protection des routes
```typescript
// Route publique
<Route path="/" element={<LandingPage />} />

// Route authentifiée
<Route element={<RequireAuth />}>
  <Route path="/dashboard" element={<DashboardPage />} />
</Route>

// Route admin
<Route element={<RequireAuth role="admin" />}>
  <Route path="/admin" element={<AdminDashboardPage />} />
</Route>
```

### Hooks Clerk
- `useUser()` : Infos utilisateur
- `useAuth()` : État d'authentification
- `useClerk()` : Actions (signOut, etc.)

---

## Gestion des états

### État local (useState)
- Valeurs de formulaire
- États UI (modal ouverte, onglet actif)
- Sélections temporaires

### État serveur (TanStack Query)
```typescript
// Queries
useResources()           // Liste ressources
useResource(id)          // Détail ressource
useReservations()        // Mes réservations
useReservation(id)       // Détail réservation
useAdminStats()          // Stats admin
useAdminReservations()   // Toutes réservations

// Mutations
useCreateReservation()
useUpdateReservation()
useCancelReservation()
useCreateResource()      // Admin
useUpdateResource()      // Admin
useDeleteResource()      // Admin
```

### État global (Context)
- `ToastContext` : Notifications
- `ThemeContext` : Thème (optionnel)

---

## Communication API

### Client HTTP
```typescript
// api/client.ts
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Intercepteur : ajoute le token Clerk
apiClient.interceptors.request.use(async (config) => {
  const token = await getToken();
  config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

### Services API
```
api/
├── client.ts           # Configuration axios
├── resources.ts        # CRUD ressources
├── reservations.ts     # CRUD réservations
├── users.ts            # Profil utilisateur
└── admin.ts            # Endpoints admin
```

### Mock API (développement)
```
mocks/
├── handlers.ts         # MSW handlers
├── data.ts             # Données fictives
└── browser.ts          # Setup MSW
```

---

## Structure des dossiers

```
src/
├── components/
│   ├── ui/             # Composants génériques
│   ├── layout/         # Layouts
│   ├── resources/      # Composants ressources
│   ├── reservations/   # Composants réservations
│   └── admin/          # Composants admin
│
├── pages/
│   ├── public/         # Landing, Login
│   ├── user/           # Dashboard, Ressources, Réservations, Profil
│   ├── admin/          # Pages admin
│   └── errors/         # Pages d'erreur
│
├── api/
│   ├── client.ts
│   ├── resources.ts
│   ├── reservations.ts
│   └── admin.ts
│
├── hooks/
│   ├── useResources.ts
│   ├── useReservations.ts
│   └── useAdmin.ts
│
├── context/
│   └── ToastContext.tsx
│
├── types/
│   ├── resource.ts
│   ├── reservation.ts
│   └── user.ts
│
├── lib/
│   ├── utils.ts        # Fonctions utilitaires
│   └── constants.ts    # Constantes
│
├── styles/
│   └── index.css       # Styles globaux
│
└── App.tsx
```

---

## Variables d'environnement

```env
# .env.local (non versionné)
VITE_API_URL=http://localhost:3000/api
VITE_CLERK_PUBLISHABLE_KEY=pk_test_xxx

# Backend (.env)
DATABASE_URL=postgresql://user:pass@db:5432/reservations
CLERK_SECRET_KEY=sk_test_xxx
SMTP_HOST=maildev
SMTP_PORT=1025
```

---

## Technologies

| Catégorie | Technologie |
|-----------|-------------|
| Framework | React 18 + TypeScript |
| Build | Vite |
| Routing | React Router v6 |
| État serveur | TanStack Query |
| Auth | Clerk |
| HTTP | Axios |
| Styling | CSS / Tailwind (optionnel) |
| Conteneurisation | Docker + Docker Compose |
| Email (dev) | MailDev |

---

## Flux de données

### Réservation
```
User → ReservationForm
     → Sélection ressource/date/créneau
     → Validation locale
     → useCreateReservation()
     → POST /api/reservations
     → Backend vérifie dispo
     → Crée réservation
     → Envoie emails (async)
     → Retourne succès
     → Invalidation cache
     → Toast + redirection
```

### Authentification
```
User → LoginPage
     → Saisie email
     → Clerk envoie magic link
     → User clique sur lien
     → Clerk valide
     → Session créée
     → Redirection dashboard
     → Récupération profil
```
