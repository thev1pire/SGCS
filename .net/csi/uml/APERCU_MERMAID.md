# Aperçu Visuel des Diagrammes UML (Format Mermaid)

Ce document permet de visualiser immédiatement les principaux diagrammes dans l'aperçu Markdown (`Ctrl+Shift+V`) ou sur GitHub. Les versions complètes UML 2.x (PlantUML) se trouvent dans les sous-dossiers `.puml`.

---

## 1. Cas d'Utilisation (Vue Globale)

```mermaid
flowchart LR
    Visiteur(["Visiteur"])
    Client(["Client"])
    Caissier(["Caissier"])
    Admin(["Administrateur"])

    Client -->|hérite de| Visiteur

    subgraph SYS["Système de Gestion de Cinéma (React + .NET)"]
        direction TB
        UC1(("Consulter & Filtrer Films"))
        UC2(("S'inscrire / S'authentifier JWT"))
        UC3(("Réserver Sièges + Paiement"))
        UC4(("Télécharger E-Billet QR/PDF"))
        UC5(("Annuler Réservation >= 2h"))
        UC6(("Vendre Billet au Guichet"))
        UC7(("Scanner / Valider QR Code"))
        UC8(("Gérer Films, Salles & Sièges"))
        UC9(("Planifier Séances anti-conflit"))
        UC10(("Dashboard KPIs & Utilisateurs"))
    end

    Visiteur --> UC1
    Visiteur --> UC2
    Client --> UC3
    Client --> UC4
    Client --> UC5
    Caissier --> UC2
    Caissier --> UC6
    Caissier --> UC7
    Admin --> UC2
    Admin --> UC8
    Admin --> UC9
    Admin --> UC10
```

---

## 2. Diagramme de Classes

```mermaid
classDiagram
    class Utilisateur {
        -int id
        -string nom
        -string prenom
        -string email
        -string motDePasseHash
        -RoleUtilisateur role
        -bool estActif
        +seConnecter()
        +modifierProfil()
    }

    class Genre {
        -int id
        -string nom
    }

    class Film {
        -int id
        -string titre
        -int dureeMinutes
        -DateOnly dateSortie
        -string afficheUrl
        -StatutFilm statut
        -bool estActif
        +calculerNoteMoyenne()
    }

    class Salle {
        -int id
        -string nom
        -int capacite
        -int nombreRangees
        -int siegesParRangee
        -TypeProjection typeProjection
        +genererPlanSieges()
    }

    class Siege {
        -int id
        -string rangee
        -int numero
        -TypeSiege typeSiege
        -decimal supplementPrix
        -bool estActif
    }

    class Seance {
        -int id
        -DateTime dateHeureDebut
        -DateTime dateHeureFin
        -LangueSeance langue
        -FormatSeance format
        -decimal prixBase
        -StatutSeance statut
        +getSiegesDisponibles()
    }

    class Promotion {
        -int id
        -string code
        -decimal pourcentageReduction
        -bool estActive
    }

    class Reservation {
        -int id
        -string reference
        -DateTime dateReservation
        -DateTime dateExpiration
        -decimal montantTotal
        -StatutReservation statut
        -CanalReservation canal
        +confirmer()
        +annuler()
    }

    class Billet {
        -int id
        -string codeQR
        -CategorieTarif categorieTarif
        -decimal prixFinal
        -bool estUtilise
        -DateTime dateValidation
        +validerEntree()
        +exporterPDF()
    }

    class Paiement {
        -int id
        -decimal montant
        -ModePaiement modePaiement
        -StatutPaiement statut
        -string referenceTransaction
        -DateTime datePaiement
    }

    class Avis {
        -int id
        -int note
        -string commentaire
        -DateTime dateAvis
    }

    Film "0..*" -- "1..*" Genre
    Salle "1" *-- "1..*" Siege
    Film "1" -- "0..*" Seance
    Salle "1" -- "0..*" Seance
    Utilisateur "0..1" -- "0..*" Reservation
    Seance "1" -- "0..*" Reservation
    Promotion "0..1" -- "0..*" Reservation
    Reservation "1" *-- "1..*" Billet
    Siege "1" -- "0..*" Billet
    Reservation "1" -- "0..1" Paiement
    Utilisateur "1" -- "0..*" Avis
    Film "1" -- "0..*" Avis
```

---

## 3. Modèle Logique de Données (MLD / ER)

```mermaid
erDiagram
    UTILISATEURS ||--o{ RESERVATIONS : effectue
    UTILISATEURS ||--o{ AVIS : redige
    FILMS ||--o{ AVIS : recoit
    FILMS ||--o{ FILM_GENRES : possede
    GENRES ||--o{ FILM_GENRES : classe
    FILMS ||--o{ SEANCES : programme
    SALLES ||--|{ SIEGES : contient
    SALLES ||--o{ SEANCES : accueille
    SEANCES ||--o{ RESERVATIONS : concerne
    PROMOTIONS ||--o{ RESERVATIONS : reduit
    RESERVATIONS ||--|{ BILLETS : genere
    SIEGES ||--o{ BILLETS : occupe
    SEANCES ||--o{ BILLETS : reference
    RESERVATIONS ||--o| PAIEMENTS : regle
```

---

## 4. Diagramme de Séquence — Réservation, Concurrence & QR Code

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant React as Frontend React
    participant API as ASP.NET Core API
    participant DB as Base de Données

    Client->>React: Choisit une séance
    React->>API: GET /api/seances/{id}/plan-sieges
    API->>DB: Charge sièges + billets actifs
    DB-->>API: États des sièges
    API-->>React: 200 OK (Plan interactif)
    React-->>Client: Affiche plan de salle

    Client->>React: Sélectionne sièges (1..8) + tarifs
    React->>API: POST /api/reservations (JWT)
    API->>DB: BEGIN TRANSACTION + Vérif disponibilité
    alt Siège déjà pris (Conflit)
        API->>DB: ROLLBACK
        API-->>React: 409 Conflict
        React-->>Client: Alerte + rafraîchissement plan
    else Sièges libres
        API->>DB: INSERT Reservation (EnAttente, Exp +10m) + Billets
        API->>DB: COMMIT
        API-->>React: 201 Created (Compte à rebours 10:00)
        Client->>React: Valide le paiement
        React->>API: POST /api/reservations/{id}/payer
        API->>DB: INSERT Paiement + UPDATE Confirmee + Codes QR
        API-->>React: 200 OK (E-Billets + QR Codes)
        React-->>Client: Affiche E-Billets téléchargeables PDF
    end
```

---

## 5. Diagramme d'États-Transitions — Cycle de Vie d'une Réservation

```mermaid
stateDiagram-v2
    [*] --> EnAttente : Sélection sièges (Verrou 10 min)
    EnAttente --> Expiree : Délai 10 min dépassé
    EnAttente --> Annulee : Abandon client
    EnAttente --> Confirmee : Paiement réussi / QR généré
    Confirmee --> Annulee : Annulation (>= 2h avant séance)
    Confirmee --> Terminee : Billets scannés / Fin de séance
    Expiree --> [*]
    Annulee --> [*]
    Terminee --> [*]
```

---

## 6. Architecture Composants & Déploiement (React + .NET)

```mermaid
flowchart LR
    subgraph Clients["Postes Utilisateurs"]
        Web["Navigateur Client/Admin\n(React SPA)"]
        Pos["Poste Guichet Caissier\n(React POS + Scanner QR)"]
    end

    subgraph CloudFront["Hébergement Frontend"]
        Vercel["Vercel / Netlify\n(Build Vite + CDN HTTPS)"]
    end

    subgraph CloudBack["Hébergement Backend (.NET 8)"]
        API["ASP.NET Core Web API\n(Docker / Render / MonsterASP)\nJWT + EF Core + QRCoder + QuestPDF"]
        Job["BackgroundService\n(Expiration 10 min)"]
    end

    subgraph DataCloud["Données & Services Cloud"]
        DB[("PostgreSQL / SQL Server\n(Neon / Supabase / Azure SQL)")]
        CloudImg["Cloudinary\n(Affiches Films)"]
        Pay["Passerelle Paiement\n(Simulée / Stripe Test)"]
    end

    Web -->|HTTPS| Vercel
    Pos -->|HTTPS| Vercel
    Web -->|REST JSON + JWT| API
    Pos -->|REST JSON + JWT| API
    API --> DB
    Job --> DB
    API --> CloudImg
    API --> Pay
```

---

## 7. Navigation des Interfaces React

```mermaid
flowchart TD
    Home["Accueil (/)"] --> Catalog["Catalogue Films (/films)"]
    Home --> Detail["Fiche Film & Séances (/films/:id)"]
    Catalog --> Detail
    Home --> Login["Connexion / Inscription (/login)"]

    Detail -->|Client connecté| SeatMap["Plan de Salle Interactif (/reservation/:seanceId)"]
    Detail -->|Non connecté| Login
    SeatMap --> Checkout["Paiement & Récap (/checkout/:id)"]
    Checkout --> Confirm["Confirmation & E-Billet QR (/confirmation/:id)"]
    Confirm --> MyTickets["Mes Réservations & PDF (/mes-billets)"]

    Login -->|Role Caissier| POS["Guichet POS (/caissier/guichet)"]
    POS <--> Scan["Scanner QR Entrée (/caissier/scanner)"]

    Login -->|Role Admin| Dash["Dashboard KPIs (/admin/dashboard)"]
    Dash <--> MFilms["Gestion Films (/admin/films)"]
    Dash <--> MRooms["Gestion Salles & Sièges (/admin/salles)"]
    Dash <--> MShows["Planning Séances (/admin/seances)"]
    Dash <--> MUsers["Utilisateurs & Promos (/admin/utilisateurs)"]
```
