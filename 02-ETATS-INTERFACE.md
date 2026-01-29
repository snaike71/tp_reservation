# ÉTATS DE L'INTERFACE
## Système de Réservation en Ligne

---

## Pages publiques

### Page : Landing Page

#### État initial
- **Vue** : Page d'accueil avec présentation du service
- **Éléments** : Logo, titre, description, boutons "Se connecter" et "S'inscrire"
- **Comportement** : Navigation vers la page de connexion

#### État utilisateur connecté
- **Vue** : Redirection automatique vers le dashboard
- **Comportement** : L'utilisateur authentifié ne voit pas cette page

---

### Page : Connexion / Inscription (Magic Link)

#### État initial
- **Vue** : Formulaire avec champ email
- **Éléments** : Champ email, bouton "Envoyer le lien"
- **Comportement** : Bouton inactif tant que l'email n'est pas valide

#### État envoi en cours
- **Vue** : Formulaire désactivé, spinner sur le bouton
- **Message** : "Envoi du lien..."
- **Comportement** : Aucune action possible

#### État succès (lien envoyé)
- **Vue** : Message de confirmation
- **Message** : "Un lien de connexion a été envoyé à votre adresse email."
- **Éléments** : Bouton "Renvoyer le lien" (désactivé pendant 60s)

#### État erreur
- **Vue** : Message d'erreur sous le champ email
- **Messages possibles** :
  - "Adresse email invalide"
  - "Erreur lors de l'envoi. Réessayez."
- **Comportement** : Permet de corriger et réessayer

---

## Pages utilisateur authentifié

### Page : Dashboard Utilisateur

#### État de chargement
- **Vue** : Skeleton du dashboard
- **Éléments** : Placeholders pour les widgets
- **Comportement** : Aucune action possible

#### État de succès
- **Vue** : Dashboard complet
- **Éléments** :
  - Message de bienvenue "Bonjour, [Prénom]"
  - Prochaines réservations (max 3)
  - Accès rapide : "Nouvelle réservation", "Mes réservations"
  - Statistiques personnelles (nombre de réservations ce mois)
- **Comportement** : Navigation vers les différentes sections

#### État sans réservation
- **Vue** : Dashboard avec section vide
- **Message** : "Aucune réservation à venir"
- **Éléments** : Bouton "Réserver maintenant"

#### État erreur
- **Vue** : Message d'erreur + bouton réessayer
- **Message** : "Impossible de charger vos données"

---

### Page : Liste des Ressources

#### État de chargement
- **Vue** : Grille de cartes en skeleton
- **Message** : "Chargement des ressources..."

#### État de succès
- **Vue** : Grille de cartes ressources
- **Éléments par carte** :
  - Nom de la ressource
  - Description courte
  - Capacité
  - Indicateur disponibilité (vert/rouge)
  - Bouton "Voir" / "Réserver"
- **Comportement** : Clic → page détail ou formulaire réservation

#### État liste vide
- **Vue** : Message centré avec icône
- **Message** : "Aucune ressource disponible pour le moment"

#### État erreur
- **Vue** : Message d'erreur + bouton réessayer
- **Message** : "Impossible de charger les ressources"

---

### Page : Création de Réservation

#### État initial
- **Vue** : Formulaire de réservation
- **Champs** :
  - Sélecteur de ressource (pré-rempli si venant du détail)
  - Sélecteur de date
  - Grille des créneaux horaires
  - Titre de la réservation (optionnel)
- **Bouton** : "Réserver" (inactif)

#### État chargement des créneaux
- **Vue** : Grille horaire en skeleton
- **Message** : "Chargement des disponibilités..."

#### État créneaux affichés
- **Vue** : Grille avec créneaux colorés
- **Créneaux disponibles** : Fond vert, cliquables
- **Créneaux réservés** : Fond gris, non cliquables
- **Créneau sélectionné** : Bordure bleue

#### État formulaire valide
- **Vue** : Tous les champs remplis
- **Bouton** : "Réserver" (actif)

#### État envoi en cours
- **Vue** : Formulaire désactivé
- **Bouton** : Spinner + "Réservation en cours..."

#### État succès
- **Vue** : Message de confirmation
- **Message** : "Réservation confirmée !"
- **Éléments** : Récapitulatif, boutons "Voir mes réservations" / "Nouvelle réservation"
- **Notification** : Toast de succès

#### État erreur
- **Messages possibles** :
  - "Ce créneau n'est plus disponible" → suggestion de rafraîchir
  - "Date passée" → choisir une autre date
  - "Erreur serveur" → réessayer
- **Comportement** : Formulaire reste éditable

---

### Page : Détail d'une Réservation

#### État de chargement
- **Vue** : Skeleton de la page détail

#### État de succès (réservation active)
- **Vue** : Détails complets
- **Éléments** :
  - Nom de la ressource
  - Date et horaires
  - Titre
  - Statut (badge coloré)
  - Date de création
- **Actions** : Boutons "Modifier" et "Annuler"

#### État réservation modifiée
- **Vue** : Même affichage avec badge "Modifiée"
- **Info supplémentaire** : Date de modification

#### État réservation annulée
- **Vue** : Affichage grisé
- **Badge** : "Annulée" en rouge
- **Actions** : Aucune action disponible

#### État réservation passée
- **Vue** : Affichage normal avec badge "Passée"
- **Actions** : Aucune modification possible

#### État erreur 404
- **Vue** : Page d'erreur
- **Message** : "Cette réservation n'existe pas"
- **Action** : Bouton "Retour à mes réservations"

---

### Page : Modification de Réservation

#### État initial
- **Vue** : Formulaire pré-rempli avec les valeurs actuelles
- **Éléments** : Mêmes champs que création
- **Bouton** : "Enregistrer les modifications"

#### État envoi en cours
- **Vue** : Formulaire désactivé, spinner

#### État succès
- **Vue** : Redirection vers le détail
- **Notification** : Toast "Réservation modifiée"

#### État erreur
- **Messages** : Mêmes que création
- **Comportement** : Formulaire reste éditable

---

### Page : Historique des Réservations

#### État de chargement
- **Vue** : Liste en skeleton

#### État de succès
- **Vue** : Liste des réservations avec filtres
- **Filtres** : Par statut (toutes, actives, passées, annulées)
- **Tri** : Par date (récentes d'abord)
- **Éléments par ligne** :
  - Ressource
  - Date/heure
  - Statut (badge)
  - Actions

#### État liste vide
- **Message** : "Aucune réservation dans l'historique"
- **Action** : Bouton "Faire une réservation"

#### État erreur
- **Message** : "Impossible de charger l'historique"
- **Action** : Bouton réessayer

---

### Page : Profil Utilisateur & Sécurité

#### État de chargement
- **Vue** : Skeleton du profil

#### État de succès
- **Vue** : Informations du profil
- **Sections** :
  - Informations personnelles (email, nom)
  - Sécurité (2FA activé/désactivé)
  - Zone danger (suppression compte)
- **Actions** : Géré par Clerk (redirection vers Clerk UI)

#### État suppression en cours
- **Vue** : Modal de confirmation
- **Message** : "Êtes-vous sûr ? Cette action est irréversible."
- **Boutons** : "Annuler" / "Supprimer définitivement"

---

## Pages administrateur

### Page : Dashboard Admin

#### État de chargement
- **Vue** : Widgets en skeleton

#### État de succès
- **Vue** : Dashboard avec statistiques
- **Widgets** :
  - Total réservations (ce mois)
  - Réservations actives
  - Utilisateurs inscrits
  - Ressource la plus demandée
  - Graphique des réservations (7 derniers jours)
- **Accès rapides** : Gestion ressources, Gestion réservations

---

### Page : Gestion des Ressources (Admin)

#### État de chargement
- **Vue** : Tableau en skeleton

#### État de succès
- **Vue** : Tableau des ressources
- **Colonnes** : Nom, Capacité, Statut, Actions
- **Actions par ligne** : Modifier, Activer/Désactiver, Supprimer
- **Action globale** : Bouton "Ajouter une ressource"

#### État modal création/édition
- **Vue** : Modal avec formulaire
- **Champs** : Nom, description, capacité, horaires, règles
- **Validation** : En temps réel

#### État suppression
- **Vue** : Modal de confirmation
- **Message** : "Supprimer cette ressource ? Les réservations futures seront annulées."

---

### Page : Gestion des Réservations (Admin)

#### État de chargement
- **Vue** : Tableau en skeleton

#### État de succès
- **Vue** : Tableau de toutes les réservations
- **Filtres** : Par ressource, par statut, par date
- **Colonnes** : Utilisateur, Ressource, Date, Statut, Actions
- **Actions** : Voir détail, Annuler

---

## Pages système

### Page : Erreur 401 (Non authentifié)
- **Message** : "Connexion requise"
- **Action** : Bouton "Se connecter"

### Page : Erreur 403 (Non autorisé)
- **Message** : "Accès non autorisé"
- **Action** : Bouton "Retour à l'accueil"

### Page : Erreur 404 (Page non trouvée)
- **Message** : "Page introuvable"
- **Action** : Bouton "Retour à l'accueil"

### Page : Erreur 500 (Erreur serveur)
- **Message** : "Une erreur est survenue"
- **Action** : Bouton "Réessayer" / "Retour à l'accueil"

### Page : Chargement global
- **Vue** : Spinner centré avec logo
- **Usage** : Vérification initiale de l'authentification

---

## États transversaux

### Navigation
- **Utilisateur standard** : Dashboard, Ressources, Mes réservations, Profil
- **Administrateur** : + Admin (Dashboard, Ressources, Réservations)
- **État actif** : Lien surligné

### Notifications (Toast)
- **Succès** : Fond vert, disparaît après 5s
- **Erreur** : Fond rouge, reste jusqu'à fermeture
- **Info** : Fond bleu, disparaît après 5s

### Loader global
- **Quand** : Changement de page, vérification auth
- **Vue** : Barre de progression en haut de l'écran
