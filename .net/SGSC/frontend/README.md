# SGSC Frontend — Système de Gestion d'une Salle de Cinéma

Interface web SPA (**React + TypeScript + Vite + Tailwind CSS**) du projet **SGSC**, conçue en thème **Dark Mode Cinéma** et connectée à l'API REST ASP.NET Core (`SGSC.Api` sur `http://localhost:5150`).

---

## 1. Prérequis

- **Node.js** `>= 18` (testé avec Node `v26.12.0`)
- **npm** `>= 9` (testé avec npm `11.20.0`)
- Backend `.NET` (`SGSC.Api`) démarré sur `http://localhost:5150` pour les appels API en direct (un mode aperçu / démo RBAC reste disponible hors ligne).

---

## 2. Installation & Scripts

Depuis le dossier `d:\projects\.net\SGSC\frontend` :

```powershell
# 1. Installer les dépendances npm
npm install

# 2. Lancer le serveur de développement Vite sur http://localhost:5173
npm run dev

# 3. Vérifier le typage TypeScript et générer le build de production (dossier dist/)
npm run build

# 4. Vérifier la qualité du code avec ESLint
npm run lint

# 5. Prévisualiser localement le build de production
npm run preview
```

---

## 3. Configuration Environnement & Proxy API

Les fichiers `.env` et `.env.example` définissent l'URL de l'API REST `.NET` :

```env
VITE_API_URL=http://localhost:5150/api
```

De plus, `vite.config.ts` configure :
- Le port fixe **`5173`** (`http://localhost:5173`), autorisé par la politique CORS du backend `.NET`.
- Un proxy de développement `/api` redirigé vers `http://localhost:5150`.

La page d'accueil (`HomePage`) intègre un **badge de santé en direct** interrogeant `GET /api/health` via `checkApiHealth()` pour confirmer instantanément la liaison Frontend ↔ Backend.

---

## 4. Architecture Modulaire (`src/`)

Alignée sur la **Section 8.3** du cahier des charges (`gestionCinema.txt`) :

```text
frontend/
├── public/
│   └── cinema-icon.svg
├── src/
│   ├── api/
│   │   ├── axiosClient.ts       # Instance Axios, intercepteur JWT Bearer, gestion 401 & checkApiHealth()
│   │   ├── authApi.ts           # Endpoints d'authentification (/api/auth/*)
│   │   └── filmApi.ts           # Endpoints catalogue films & genres (/api/films, /api/genres)
│   ├── assets/
│   │   └── sgsc-logo.svg
│   ├── components/
│   │   ├── admin/
│   │   │   └── StatsCard.tsx    # Carte KPI Back-Office
│   │   ├── booking/
│   │   │   └── SeatLegend.tsx   # Légende couleurs du plan de salle (Standard, VIP, PMR, Verrouillé, Occupé)
│   │   ├── common/
│   │   │   ├── Navbar.tsx       # Barre de navigation responsive adaptée au rôle
│   │   │   ├── Footer.tsx       # Pied de page SGSC
│   │   │   └── ProtectedRoute.tsx # Garde de route RBAC (Client, Caissier, Admin)
│   │   └── movies/
│   │       └── MovieCard.tsx    # Carte film & créneaux horaires
│   ├── context/
│   │   └── AuthContext.tsx      # État d'authentification JWT + helpers de rôles (Client, Caissier, Admin)
│   ├── layouts/
│   │   ├── PublicLayout.tsx     # Layout portail public & espace spectateur
│   │   ├── CashierLayout.tsx    # Layout terminal Guichet POS & scan QR
│   │   └── AdminLayout.tsx      # Layout Back-Office avec barre latérale d'administration
│   ├── pages/
│   │   ├── public/
│   │   │   ├── HomePage.tsx     # Hero Cinéma, statut live /api/health, catalogue & filtres
│   │   │   └── LoginPage.tsx    # Connexion JWT + accès démo rapide 1-clic (Client / Caissier / Admin)
│   │   ├── client/
│   │   │   └── MyTicketsPage.tsx # Espace E-Billets QR Code, téléchargement PDF & annulation (>= 2h)
│   │   ├── cashier/
│   │   │   └── PosBookingPage.tsx # Vente rapide sur plan de salle (Espèces/TPE) & validation QR Code
│   │   └── admin/
│   │       └── DashboardPage.tsx # KPIs financiers, top films, répartition En ligne vs Guichet
│   ├── routes/
│   │   └── AppRoutes.tsx        # Déclaration centralisée des routes publiques et protégées
│   ├── types/
│   │   └── cinema.ts            # Interfaces & enums TypeScript (Utilisateur, Film, Genre, Salle, Siege, Seance, Reservation, Billet...)
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   └── vite-env.d.ts
├── .env
├── .env.example
├── eslint.config.js
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── vite.config.ts
```
