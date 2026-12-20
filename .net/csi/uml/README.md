# Dossier UML — Système de Gestion d'une Salle de Cinéma (React + .NET)

Ce dossier regroupe l'ensemble des **19 diagrammes UML 2.x** couvrant l'analyse fonctionnelle, la conception orientée objet, les scénarios dynamiques, les interfaces et l'architecture logicielle/matérielle du projet.

---

## Inventaire des Diagrammes

### 1. Cas d'Utilisation (`01_cas_utilisation/`)
| Fichier | Description |
|---|---|
| `01_use_case_global.puml` | Vue globale des 4 acteurs (`Visiteur`, `Client`, `Caissier`, `Administrateur`) et des 23 cas d'utilisation (`<<include>>` / `<<extend>>`). |
| `02_use_case_client_reservation.puml` | Zoom détaillé sur le parcours de réservation, verrouillage temporaire, paiement et billetterie QR/PDF. |
| `03_use_case_admin_caissier.puml` | Zoom détaillé sur l'exploitation au guichet (vente + scan QR) et le Back-Office administrateur. |

### 2. Classes, Données & Packages (`02_classes_et_donnees/`)
| Fichier | Description |
|---|---|
| `01_diagramme_classes.puml` | Diagramme de classes complet : 11 entités métier, 12 énumérations, attributs typés, méthodes, compositions et cardinalités. |
| `02_modele_relationnel_mld.puml` | Modèle Logique de Données (MLD / ERD) prêt pour EF Core (SQL Server / PostgreSQL) avec PK, FK, contraintes `UNIQUE` et index anti-double réservation. |
| `03_diagramme_packages.puml` | Découpage en packages et couches architecturales (React SPA + ASP.NET Core Web API). |

### 3. Diagrammes de Séquence (`03_sequences/`)
| Fichier | Description |
|---|---|
| `01_seq_authentification_jwt.puml` | Authentification BCrypt + génération JWT + routage par rôle (`Admin`, `Caissier`, `Client`). |
| `02_seq_reservation_sieges.puml` | Scénario critique complet : plan de salle, transaction SQL anti-conflit, verrouillage 10 min, paiement et génération QR Code. |
| `03_seq_planification_seance.puml` | Planification d'une séance par l'Admin avec calcul de fin (`+20 min` nettoyage) et contrôle de chevauchement horaire (`RG-05`). |
| `04_seq_validation_billet_qr.puml` | Contrôle d'entrée par le Caissier (scan QR Code : Valide / Déjà utilisé / Annulé / Mauvaise séance). |
| `05_seq_annulation_reservation.puml` | Annulation par le Client avec contrôle de la règle des 2 heures (`RG-10`), remboursement et libération des sièges. |

### 4. Activités & États-Transitions (`04_activites_et_etats/`)
| Fichier | Description |
|---|---|
| `01_activite_reservation_en_ligne.puml` | Workflow de réservation en ligne avec couloirs d'activité (*swimlanes* : Client, React, API .NET). |
| `02_activite_gestion_seances_vente.puml` | Cycle d'exploitation complet : programmation -> vente en ligne & guichet (parallèle) -> scan entrée -> statistiques. |
| `03_etats_reservation.puml` | Machine à états d'une `Reservation` (`EnAttente`, `Confirmee`, `Annulee`, `Expiree`, `Terminee`). |
| `04_etats_siege_seance.puml` | Machines à états d'un `Siege` (pour une séance) et d'un `Billet` (cycle de vie du QR Code). |

### 5. Composants & Déploiement (`05_architecture_composants_deploiement/`)
| Fichier | Description |
|---|---|
| `01_diagramme_composants.puml` | Architecture des composants logiciels React, ASP.NET Core, EF Core, SignalR, QRCoder/QuestPDF et services externes. |
| `02_diagramme_deploiement.puml` | Topologie d'hébergement Cloud (Navigateur & Caisse -> Vercel/Netlify -> Render Docker .NET -> PostgreSQL Neon -> Cloudinary). |

### 6. Interfaces & Navigation (`06_interfaces_et_navigation/`)
| Fichier | Description |
|---|---|
| `01_diagramme_navigation_interfaces.puml` | Cinématique complète des écrans React par zone d'accès (Public, Client, Caissier, Admin). |
| `02_contrats_interfaces_api.puml` | Diagramme UML des interfaces logicielles C# (`IAuthService`, `IFilmService`, `ISalleService`, `ISeanceService`, `IReservationService`, `IBilletService`, `IDashboardService`). |

---

## Comment visualiser et exporter les diagrammes (PNG / SVG) pour le rapport

1. **Aperçu instantané sans extension** : ouvrez [`APERCU_MERMAID.md`](./APERCU_MERMAID.md) dans VS Code / Antigravity (Preview Markdown `Ctrl+Shift+V`).
2. **Dans VS Code (PlantUML)** : installez l'extension **PlantUML** (`jebbs.plantuml`), ouvrez n'importe quel fichier `.puml` et appuyez sur `Alt+D` pour l'aperçu, puis cliquez droit -> *Export Current Diagram* (PNG ou SVG haute qualité pour Word/LaTeX).
3. **En ligne (sans installation)** : copiez le contenu d'un fichier `.puml` sur https://www.plantuml.com/plantuml ou https://www.planttext.com/ et téléchargez directement l'image SVG/PNG.
