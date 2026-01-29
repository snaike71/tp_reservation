# CONTRAT API FRONTEND / BACKEND
## Système de Réservation en Ligne

---

## Périmètre fonctionnel

**Type d'élément réservable** : Ressources (salles, équipements, créneaux)

**Public cible** : Utilisateurs authentifiés (standard et administrateurs)

**Parcours utilisateur principal** :
"Un utilisateur doit pouvoir s'authentifier via magic link, consulter les ressources disponibles, créer/modifier/annuler ses réservations, et recevoir des notifications email à chaque étape."

---

## Authentification

L'authentification est gérée par **Clerk** (user-managed). Aucun mot de passe n'est géré par l'application.

### Mécanismes supportés
- Inscription via magic link
- Connexion via magic link  
- Double authentification (2FA)
- Gestion de session sécurisée
- Déconnexion

### Headers d'authentification
Toutes les routes protégées nécessitent :
```
Authorization: Bearer <clerk_session_token>
```

### Rôles utilisateur
- `user` : Utilisateur standard
- `admin` : Administrateur avec accès complet

---

## Actions API

### 1. Récupérer le profil utilisateur

**Endpoint** : `GET /api/users/me`

**Authentification** : Requise

**Intention** : Récupérer les informations du profil de l'utilisateur connecté.

**Réponses** :

#### Succès (200 OK)
```json
{
  "id": "user_abc123",
  "email": "jean.dupont@email.com",
  "firstName": "Jean",
  "lastName": "Dupont",
  "role": "user",
  "createdAt": "2024-01-10T10:00:00Z"
}
```

#### Non authentifié (401 Unauthorized)
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Authentification requise."
  }
}
```

---

### 2. Supprimer son compte

**Endpoint** : `DELETE /api/users/me`

**Authentification** : Requise

**Intention** : Supprimer définitivement le compte utilisateur et ses données.

**Réponses** :

#### Succès (200 OK)
```json
{
  "message": "Compte supprimé avec succès."
}
```

**Email déclenché** : Confirmation de suppression de compte

---

### 3. Récupérer la liste des ressources

**Endpoint** : `GET /api/resources`

**Authentification** : Requise

**Paramètres optionnels** :
- `active` (boolean) : Filtrer par statut actif/inactif

**Réponses** :

#### Succès (200 OK)
```json
{
  "resources": [
    {
      "id": "res-1",
      "name": "Salle Paris",
      "description": "Grande salle de réunion avec vue panoramique",
      "capacity": 10,
      "isActive": true,
      "availability": {
        "days": ["lundi", "mardi", "mercredi", "jeudi", "vendredi"],
        "startTime": "08:00",
        "endTime": "19:00"
      },
      "rules": {
        "minDuration": 30,
        "maxDuration": 240
      }
    }
  ]
}
```

#### Liste vide (200 OK)
```json
{
  "resources": []
}
```

---

### 4. Récupérer une ressource

**Endpoint** : `GET /api/resources/{resourceId}`

**Authentification** : Requise

**Paramètres optionnels** :
- `date` (string) : Date pour afficher les disponibilités (YYYY-MM-DD)

**Réponses** :

#### Succès (200 OK)
```json
{
  "id": "res-1",
  "name": "Salle Paris",
  "description": "Grande salle de réunion avec vue panoramique",
  "capacity": 10,
  "isActive": true,
  "availability": {
    "days": ["lundi", "mardi", "mercredi", "jeudi", "vendredi"],
    "startTime": "08:00",
    "endTime": "19:00"
  },
  "rules": {
    "minDuration": 30,
    "maxDuration": 240
  },
  "slots": [
    { "start": "09:00", "end": "10:00", "available": true },
    { "start": "10:00", "end": "11:00", "available": false, "reservedBy": "Marie M." }
  ]
}
```

#### Ressource inexistante (404 Not Found)
```json
{
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "Cette ressource n'existe pas."
  }
}
```

---

### 5. Créer une ressource (Admin)

**Endpoint** : `POST /api/resources`

**Authentification** : Requise (admin uniquement)

**Données envoyées** :
```json
{
  "name": "Salle Tokyo",
  "description": "Petite salle pour calls",
  "capacity": 4,
  "isActive": true,
  "availability": {
    "days": ["lundi", "mardi", "mercredi", "jeudi", "vendredi"],
    "startTime": "08:00",
    "endTime": "19:00"
  },
  "rules": {
    "minDuration": 30,
    "maxDuration": 120
  }
}
```

**Réponses** :

#### Succès (201 Created)
```json
{
  "id": "res-6",
  "name": "Salle Tokyo",
  "description": "Petite salle pour calls",
  "capacity": 4,
  "isActive": true,
  "createdAt": "2024-01-15T14:30:00Z"
}
```

#### Non autorisé (403 Forbidden)
```json
{
  "error": {
    "code": "FORBIDDEN",
    "message": "Accès réservé aux administrateurs."
  }
}
```

---

### 6. Modifier une ressource (Admin)

**Endpoint** : `PUT /api/resources/{resourceId}`

**Authentification** : Requise (admin uniquement)

**Données envoyées** : Mêmes champs que la création (partiels acceptés)

**Réponses** :

#### Succès (200 OK)
```json
{
  "id": "res-1",
  "name": "Salle Paris (modifiée)",
  "updatedAt": "2024-01-15T15:00:00Z"
}
```

---

### 7. Supprimer une ressource (Admin)

**Endpoint** : `DELETE /api/resources/{resourceId}`

**Authentification** : Requise (admin uniquement)

**Réponses** :

#### Succès (200 OK)
```json
{
  "message": "Ressource supprimée."
}
```

---

### 8. Créer une réservation

**Endpoint** : `POST /api/reservations`

**Authentification** : Requise

**Données envoyées** :
```json
{
  "resourceId": "res-1",
  "date": "2024-01-20",
  "startTime": "09:00",
  "endTime": "10:00",
  "title": "Réunion équipe"
}
```

**Réponses** :

#### Succès (201 Created)
```json
{
  "id": "resa-789",
  "resourceId": "res-1",
  "resourceName": "Salle Paris",
  "userId": "user_abc123",
  "userName": "Jean Dupont",
  "date": "2024-01-20",
  "startTime": "09:00",
  "endTime": "10:00",
  "title": "Réunion équipe",
  "status": "active",
  "createdAt": "2024-01-15T14:30:00Z"
}
```

**Emails déclenchés** :
- Confirmation à l'utilisateur
- Notification à l'administrateur

#### Créneau indisponible (409 Conflict)
```json
{
  "error": {
    "code": "SLOT_UNAVAILABLE",
    "message": "Ce créneau n'est plus disponible."
  }
}
```

#### Durée invalide (400 Bad Request)
```json
{
  "error": {
    "code": "INVALID_DURATION",
    "message": "La durée doit être entre 30 et 240 minutes."
  }
}
```

#### Date passée (400 Bad Request)
```json
{
  "error": {
    "code": "PAST_DATE",
    "message": "Impossible de réserver une date passée."
  }
}
```

---

### 9. Récupérer mes réservations

**Endpoint** : `GET /api/reservations/me`

**Authentification** : Requise

**Paramètres optionnels** :
- `status` : Filtrer par statut (active, modified, cancelled, past)
- `from` : Date de début (YYYY-MM-DD)
- `to` : Date de fin (YYYY-MM-DD)

**Réponses** :

#### Succès (200 OK)
```json
{
  "reservations": [
    {
      "id": "resa-789",
      "resourceId": "res-1",
      "resourceName": "Salle Paris",
      "date": "2024-01-20",
      "startTime": "09:00",
      "endTime": "10:00",
      "title": "Réunion équipe",
      "status": "active",
      "createdAt": "2024-01-15T14:30:00Z"
    }
  ]
}
```

---

### 10. Récupérer une réservation

**Endpoint** : `GET /api/reservations/{reservationId}`

**Authentification** : Requise

**Réponses** :

#### Succès (200 OK)
```json
{
  "id": "resa-789",
  "resourceId": "res-1",
  "resourceName": "Salle Paris",
  "userId": "user_abc123",
  "userName": "Jean Dupont",
  "date": "2024-01-20",
  "startTime": "09:00",
  "endTime": "10:00",
  "title": "Réunion équipe",
  "status": "active",
  "createdAt": "2024-01-15T14:30:00Z",
  "modifiedAt": null,
  "cancelledAt": null
}
```

#### Réservation inexistante (404 Not Found)
```json
{
  "error": {
    "code": "RESERVATION_NOT_FOUND",
    "message": "Cette réservation n'existe pas."
  }
}
```

#### Accès non autorisé (403 Forbidden)
```json
{
  "error": {
    "code": "FORBIDDEN",
    "message": "Vous n'avez pas accès à cette réservation."
  }
}
```

---

### 11. Modifier une réservation

**Endpoint** : `PUT /api/reservations/{reservationId}`

**Authentification** : Requise

**Données envoyées** :
```json
{
  "date": "2024-01-21",
  "startTime": "14:00",
  "endTime": "15:00",
  "title": "Réunion reportée"
}
```

**Réponses** :

#### Succès (200 OK)
```json
{
  "id": "resa-789",
  "status": "modified",
  "modifiedAt": "2024-01-16T10:00:00Z"
}
```

**Email déclenché** : Confirmation de modification

---

### 12. Annuler une réservation

**Endpoint** : `DELETE /api/reservations/{reservationId}`

**Authentification** : Requise

**Réponses** :

#### Succès (200 OK)
```json
{
  "id": "resa-789",
  "status": "cancelled",
  "cancelledAt": "2024-01-16T11:00:00Z"
}
```

**Emails déclenchés** :
- Confirmation d'annulation à l'utilisateur
- Notification à l'administrateur

---

### 13. Récupérer toutes les réservations (Admin)

**Endpoint** : `GET /api/admin/reservations`

**Authentification** : Requise (admin uniquement)

**Paramètres optionnels** :
- `status`, `from`, `to`, `resourceId`, `userId`

**Réponses** : Liste complète des réservations avec infos utilisateur

---

### 14. Statistiques (Admin)

**Endpoint** : `GET /api/admin/stats`

**Authentification** : Requise (admin uniquement)

**Réponses** :

#### Succès (200 OK)
```json
{
  "totalReservations": 156,
  "activeReservations": 23,
  "cancelledReservations": 12,
  "totalUsers": 45,
  "mostUsedResource": {
    "id": "res-1",
    "name": "Salle Paris",
    "count": 67
  },
  "reservationsThisWeek": 18
}
```

---

## Codes d'erreur

| Code | HTTP | Description |
|------|------|-------------|
| `UNAUTHORIZED` | 401 | Authentification requise |
| `FORBIDDEN` | 403 | Accès non autorisé |
| `RESOURCE_NOT_FOUND` | 404 | Ressource inexistante |
| `RESERVATION_NOT_FOUND` | 404 | Réservation inexistante |
| `SLOT_UNAVAILABLE` | 409 | Créneau déjà réservé |
| `INVALID_DURATION` | 400 | Durée hors limites |
| `PAST_DATE` | 400 | Date dans le passé |
| `VALIDATION_ERROR` | 400 | Données invalides |
| `SERVER_ERROR` | 500 | Erreur technique |

---

## Notifications Email

| Événement | Destinataire | Déclenché par |
|-----------|--------------|---------------|
| Confirmation réservation | Utilisateur | POST /reservations |
| Modification réservation | Utilisateur | PUT /reservations/:id |
| Annulation réservation | Utilisateur | DELETE /reservations/:id |
| Rappel J-1 | Utilisateur | Tâche planifiée |
| Suppression compte | Utilisateur | DELETE /users/me |
| Nouvelle réservation | Admin | POST /reservations |
| Annulation | Admin | DELETE /reservations/:id |

---

## Notes techniques

- Dates au format ISO 8601 (YYYY-MM-DD)
- Heures au format 24h (HH:MM)
- Timestamps au format ISO 8601 avec timezone
- Toutes les réponses en JSON (Content-Type: application/json)
- Authentification via Clerk (Bearer token)
- L'échec d'envoi d'email ne bloque pas l'opération
