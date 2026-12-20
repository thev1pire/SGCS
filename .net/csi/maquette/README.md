# Maquettes WebApp — CinéVision (Gestion d'une Salle de Cinéma)

Ce dossier contient le **prototype interactif haute fidélité** (HTML5 / CSS3 / JavaScript, 100% autonome sans serveur ni dépendance externe) couvrant l'ensemble des **14 écrans** définis dans le cahier des charges (`analyse/gestionCinema.txt`) et le diagramme de navigation (`uml/06_interfaces_et_navigation/`).

---

## Comment ouvrir les maquettes

1. Double-cliquez directement sur [`index.html`](./index.html) pour l'ouvrir dans Chrome, Edge ou Firefox.
2. Utilisez la **barre de navigation en haut** pour basculer instantanément entre les 7 modules (Public, Client, Caissier, Administrateur).
3. Cliquez sur le bouton **`Mode Capture`** en haut à droite pour masquer la barre de maquette et prendre des captures d'écran propres pour votre **rapport CSI**.

---

## Inventaire des Maquettes Interactives

| Fichier | Rôle / Espace | Écrans & Interactions Simulées |
|---|---|---|
| [`index.html`](./index.html) | Public / Visiteur | Page d'accueil (Hero Banner), catalogue des films à l'affiche, recherche & filtres fonctionnels (titre, genre, format, langue), section Prochainement. |
| [`film-detail.html`](./film-detail.html) | Public / Client | Fiche film complète, lecteur bande-annonce intégré, sélecteur de séances par date avec places restantes, avis & notation spectateurs. |
| [`login.html`](./login.html) | Tous rôles | Authentification Connexion / Inscription (JWT + RBAC) avec accès rapide de démonstration par rôle (`Client`, `Caissier`, `Admin`). |
| [`reservation.html`](./reservation.html) | Client | **Parcours complet en 3 étapes** : Plan de salle interactif cliquable (Standard/VIP/PMR/Verrouillé/Occupé, max 8 sièges `RG-08`), tarifs par place, code promo `CINE20` (-20%), paiement avec chrono 10 min (`RG-07`) et génération d'E-Billet avec QR Code SVG imprimable. |
| [`mes-billets.html`](./mes-billets.html) | Client | Espace Client : E-Billets à venir avec QR Code, test de la règle d'annulation `>= 2h` (`RG-10`), historique des réservations et modification du profil. |
| [`caissier.html`](./caissier.html) | Caissier | **3 onglets** : Terminal de vente rapide au guichet (POS Espèces/TPE), Scanner QR Code à l'entrée avec 3 scénarios simulés (Valide / Déjà utilisé / Invalide — `RG-11`), et suivi du remplissage temps réel. |
| [`admin.html`](./admin.html) | Administrateur | **5 modules Back-Office** : Dashboard KPIs + graphique des recettes + Top Films, CRUD Films, Éditeur visuel de la grille de sièges d'une salle, Planning des Séances avec détecteur de conflit horaire (`+20 min` — `RG-05`), et Gestion Utilisateurs/Promos. |

---

## Charte Graphique (Design System)

- **Style** : Dark Mode Cinéma immersif (compatible avec Tailwind CSS dans le futur projet React).
- **Couleurs principales** :
  - Fond principal (Obsidian) : `#090b10`
  - Surfaces & Cartes : `#111520` / `#181e2e`
  - Accent Cinéma (Crimson) : `#e50914`
  - Accent VIP / Notes (Gold) : `#f5c518`
  - Validation / Disponible (Emerald) : `#10b981`
  - PMR / Info (Blue) : `#3b82f6`
