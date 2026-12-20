// ============================================================================
// SGSC — Modèles & Enums TypeScript (alignés sur Section 6.3 & 7 du Cahier des Charges)
// ============================================================================

export const RoleUtilisateur = {
  Client: 'Client',
  Caissier: 'Caissier',
  Admin: 'Admin',
} as const;
export type RoleUtilisateur = (typeof RoleUtilisateur)[keyof typeof RoleUtilisateur];

export const StatutFilm = {
  Affiche: 'Affiche',
  Prochainement: 'Prochainement',
  Archive: 'Archive',
} as const;
export type StatutFilm = (typeof StatutFilm)[keyof typeof StatutFilm];

export const TypeProjection = {
  Standard2D: 'Standard2D',
  Projection3D: 'Projection3D',
  IMAX: 'IMAX',
  DolbyAtmos: 'DolbyAtmos',
} as const;
export type TypeProjection = (typeof TypeProjection)[keyof typeof TypeProjection];

export const TypeSiege = {
  Standard: 'Standard',
  VIP: 'VIP',
  PMR: 'PMR',
} as const;
export type TypeSiege = (typeof TypeSiege)[keyof typeof TypeSiege];

export const EtatSiegeSeance = {
  Libre: 'Libre',
  Selectionne: 'Selectionne',
  Verrouille: 'Verrouille',
  Occupe: 'Occupe',
  HorsService: 'HorsService',
} as const;
export type EtatSiegeSeance = (typeof EtatSiegeSeance)[keyof typeof EtatSiegeSeance];

export const LangueSeance = {
  VF: 'VF',
  VOSTFR: 'VOSTFR',
  VO: 'VO',
} as const;
export type LangueSeance = (typeof LangueSeance)[keyof typeof LangueSeance];

export const FormatSeance = {
  F2D: 'F2D',
  F3D: 'F3D',
  IMAX: 'IMAX',
} as const;
export type FormatSeance = (typeof FormatSeance)[keyof typeof FormatSeance];

export const StatutSeance = {
  Programmee: 'Programmee',
  EnCours: 'EnCours',
  Terminee: 'Terminee',
  Annulee: 'Annulee',
} as const;
export type StatutSeance = (typeof StatutSeance)[keyof typeof StatutSeance];

export const StatutReservation = {
  EnAttente: 'EnAttente',
  Confirmee: 'Confirmee',
  Annulee: 'Annulee',
  Expiree: 'Expiree',
} as const;
export type StatutReservation = (typeof StatutReservation)[keyof typeof StatutReservation];

export const CanalReservation = {
  EnLigne: 'EnLigne',
  Guichet: 'Guichet',
} as const;
export type CanalReservation = (typeof CanalReservation)[keyof typeof CanalReservation];

export const CategorieTarif = {
  Normal: 'Normal',
  Etudiant: 'Etudiant',
  Enfant: 'Enfant',
  VIP: 'VIP',
} as const;
export type CategorieTarif = (typeof CategorieTarif)[keyof typeof CategorieTarif];

export const ModePaiement = {
  CarteBancaire: 'CarteBancaire',
  Especes: 'Especes',
  TPE: 'TPE',
} as const;
export type ModePaiement = (typeof ModePaiement)[keyof typeof ModePaiement];

export const StatutPaiement = {
  EnAttente: 'EnAttente',
  Reussi: 'Reussi',
  Echoue: 'Echoue',
  Rembourse: 'Rembourse',
} as const;
export type StatutPaiement = (typeof StatutPaiement)[keyof typeof StatutPaiement];

// ============================================================================
// Entités Métier
// ============================================================================

export interface Utilisateur {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  role: RoleUtilisateur;
  estActif: boolean;
  dateCreation: string;
}

export interface Genre {
  id: number;
  nom: string;
}

export interface Film {
  id: number;
  titre: string;
  synopsis: string;
  dureeMinutes: number;
  dateSortie: string;
  realisateur: string;
  acteurs: string;
  afficheUrl: string;
  bandeAnnonceUrl?: string;
  classificationAge: string;
  statut: StatutFilm;
  estActif: boolean;
  noteMoyenne?: number;
  genres?: Genre[];
}

export interface Salle {
  id: number;
  nom: string;
  capacite: number;
  nombreRangees: number;
  siegesParRangee: number;
  typeProjection: TypeProjection;
  estActive: boolean;
}

export interface Siege {
  id: number;
  rangee: string;
  numero: number;
  typeSiege: TypeSiege;
  supplementPrix: number;
  estActif: boolean;
  salleId: number;
  etat?: EtatSiegeSeance;
}

export interface Seance {
  id: number;
  dateHeureDebut: string;
  dateHeureFin: string;
  langue: LangueSeance;
  format: FormatSeance;
  prixBase: number;
  statut: StatutSeance;
  filmId: number;
  salleId: number;
  film?: Film;
  salle?: Salle;
  placesDisponibles?: number;
}

export interface Promotion {
  id: number;
  code: string;
  pourcentageReduction: number;
  dateDebut: string;
  dateFin: string;
  estActive: boolean;
}

export interface Billet {
  id: number;
  codeQR: string;
  categorieTarif: CategorieTarif;
  prixFinal: number;
  estUtilise: boolean;
  dateValidation?: string | null;
  reservationId: number;
  siegeId: number;
  siege?: Siege;
}

export interface Paiement {
  id: number;
  montant: number;
  modePaiement: ModePaiement;
  statut: StatutPaiement;
  referenceTransaction: string;
  datePaiement: string;
  reservationId: number;
}

export interface Reservation {
  id: number;
  reference: string;
  dateReservation: string;
  dateExpiration?: string | null;
  montantTotal: number;
  statut: StatutReservation;
  canal: CanalReservation;
  utilisateurId?: number | null;
  seanceId: number;
  promotionId?: number | null;
  seance?: Seance;
  billets?: Billet[];
  paiement?: Paiement;
}

export interface Avis {
  id: number;
  note: number;
  commentaire: string;
  dateAvis: string;
  utilisateurId: number;
  filmId: number;
  auteurNom?: string;
}

// ============================================================================
// Réponses API & Authentification
// ============================================================================

export interface ApiHealthResponse {
  status: string;
  service: string;
  timestamp: string;
}

export interface LoginPayload {
  email: string;
  motDePasse: string;
}

export interface AuthResponse {
  token: string;
  refreshToken?: string;
  utilisateur: Utilisateur;
}
