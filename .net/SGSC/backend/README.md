# SGSC — Backend (.NET / Visual Studio Solution)

Backend API REST **ASP.NET Core Web API** pour le **Système de Gestion d'une Salle de Cinéma (SGSC)**, configuré comme une solution complète **Visual Studio 2022 / 2026**.

---

## 1. Architecture de la Solution (`SGSC.sln`)

```text
backend/
├── SGSC.sln                          # Solution Visual Studio classique (Format v12.00)
├── .editorconfig                     # Conventions de code C# / Visual Studio
├── .gitignore                        # Fichiers ignorés (.vs/, bin/, obj/, *.user)
├── nuget.config                      # Source officielle NuGet.org
├── src/
│   └── SGSC.Api/                     # Projet ASP.NET Core Web API
│       ├── BackgroundJobs/           # Tâches de fond (ex: expiration réservations 10 min)
│       ├── Controllers/              # Contrôleurs REST (ex: HealthController -> GET /api/health)
│       ├── Data/                     # Entity Framework Core (CinemaDbContext)
│       ├── DTOs/                     # Objets de transfert de données (requêtes / réponses)
│       ├── Middlewares/              # Gestion globale des exceptions (GlobalExceptionMiddleware)
│       ├── Models/                   # Entités métiers (Section 6.3) & Enums
│       ├── Properties/               # Profils Visual Studio F5 (launchSettings.json)
│       ├── Services/                 # Logique métier & génération JWT (IJwtTokenService)
│       ├── SGSC.Api.http             # Requêtes de test Visual Studio Endpoints Explorer
│       ├── appsettings.json          # SQL Server LocalDB, JWT & CORS (http://localhost:5173)
│       └── Program.cs                # Configuration DI, EF Core, JWT, CORS, OpenAPI + Swagger UI
└── tests/
    └── SGSC.Tests/                   # Projet de tests unitaires & d'intégration xUnit
```

---

## 2. Utilisation avec Visual Studio 2022 / 2026

### Ouvrir et lancer l'API avec Swagger UI (`F5`)
1. Double-cliquer sur **`SGSC.sln`** pour ouvrir la solution dans **Visual Studio**.
2. Vérifier que **`SGSC.Api`** est défini comme **Projet de démarrage** (*Set as Startup Project*).
3. Choisir le profil **`http`** (`http://localhost:5150`), **`https`** (`https://localhost:7150`), ou **`IIS Express`**.
4. Appuyer sur **`F5`** (ou `Ctrl+F5`) : le navigateur s'ouvre automatiquement sur **Swagger UI** :
   - **Swagger UI** : `http://localhost:5150/swagger`
   - **Spécification OpenAPI JSON** : `http://localhost:5150/openapi/v1.json`
   - **Health Check** : `http://localhost:5150/api/health`

### Tester les endpoints directement dans Visual Studio (`.http`)
1. Ouvrir `src/SGSC.Api/SGSC.Api.http` dans Visual Studio (ou afficher **Affichage > Autres fenêtres > Explorateur de points de terminaison / Endpoints Explorer**).
2. Cliquer sur **Send request** au-dessus de `GET {{HostAddress}}/api/health`.

### Exécuter les tests unitaires (Test Explorer)
1. Ouvrir **Test > Explorateur de tests** (*Test Explorer*) dans Visual Studio.
2. Cliquer sur **Exécuter tout** (*Run All*) pour lancer la suite **xUnit** (`SGSC.Tests`).

---

## 3. Base de Données (SQL Server LocalDB & Migrations EF Core)

La chaîne de connexion par défaut dans `appsettings.json` cible **SQL Server LocalDB** fourni avec Visual Studio :

```text
Server=(localdb)\mssqllocaldb;Database=SGSC_CinemaDb;Trusted_Connection=True;MultipleActiveResultSets=true
```

### Via la Console du Gestionnaire de Packages (Visual Studio)
Ouvrir **Outils > Gestionnaire de packages NuGet > Console du Gestionnaire de packages**, sélectionner **`src\SGSC.Api`** comme *Projet par défaut*, puis exécuter :

```powershell
Add-Migration InitialCreate -Project SGSC.Api -StartupProject SGSC.Api
Update-Database -Project SGSC.Api -StartupProject SGSC.Api
```

### Via l'interface en ligne de commande (`dotnet ef`)
```powershell
dotnet ef migrations add InitialCreate --project src/SGSC.Api --startup-project src/SGSC.Api
dotnet ef database update --project src/SGSC.Api --startup-project src/SGSC.Api
```

---

## 4. Commandes CLI (.NET SDK)

Depuis le dossier `d:\projects\.net\SGSC\backend` :

```powershell
# Restaurer les packages NuGet
dotnet restore SGSC.sln

# Compiler toute la solution
dotnet build SGSC.sln

# Exécuter les tests unitaires et d'intégration (xUnit v3 / Microsoft.Testing.Platform)
dotnet test --solution SGSC.sln

# Lancer l'API sur http://localhost:5150
dotnet run --project src/SGSC.Api --launch-profile http
```

---

## 5. Intégration Frontend React (Vite)

- La politique CORS (`FrontendCorsPolicy`) autorise l'origine `http://localhost:5173` configurée dans `appsettings.json` (`Cors:AllowedOrigins`).
- Le frontend Vite peut cibler `http://localhost:5150/api` (test rapide via `GET http://localhost:5150/api/health`).
