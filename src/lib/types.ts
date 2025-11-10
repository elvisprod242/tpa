

import { type User as FirebaseUser } from 'firebase/auth';

export interface UserProfile extends FirebaseUser {
  role?: 'admin' | 'user';
}

export type User = {
  id: string;
  username: string;
  password?: string;
  nom: string;
  prenom: string;
  role: 'admin' | 'user';
};

export type Partenaire = {
  id: string;
  nom: string;
};

export type Conducteur = {
  id: string;
  nom: string;
  prenom: string;
  numero_permis: string;
  categorie_permis: string;
  cle_obc: string;
  lieu_travail: string;
  photoURL?: string;
  points?: number;
};

export type Vehicule = {
  id: string;
  nom: string;
  immatriculation: string;
  conducteur_id: string | null;
};

export type Rapport = {
  id: string;
  date: string;
  jour: string;
  partenaire_id: string;
  conducteur_id: string;
  invariant_id: string;
  "première heure de début du trajet": string;
  "heure de fin du dernier trajet": string;
  "temps de conduite (hh:mm:ss)": string;
  "temps d'attente (hh:mm:ss)": string;
  "durée (hh:mm:ss)": string;
  "Durée de ralenti (hh:mm:ss)": string;
  "Distance (km)": string;
  "Vitesse moy. (km/h)": string;
  "vitesse maximale (km/h)": string;
};

export type Procedure = {
  id: string;
  partenaire_id: string;
  file: string;
};

export type Invariant = {
  id: string;
  partenaire_id: string;
  titre: string;
  description: string;
};

export type Objectif = {
    id: string;
    partenaire_id: string;
    invariant_id: string;
    chapitre: string;
    user_id: string;
    cible: number;
    unite?: string;
    mode: string;
    frequence: string;
};

export type Infraction = {
  id: string;
  partenaire_id: string;
  conducteur_id: string;
  invariant_id: string;
  date: string;
  rapports_id: string;
  type_infraction: string;
  nombre: number;
  mesure_disciplinaire: string;
  "Autres mesures disciplinaire": string;
  suivi: boolean;
  amelioration: boolean;
  date_suivi?: string;
};

export type InfractionFile = {
  id: string;
  infractions_id: string;
  file: string;
  description: string;
};

export type Kpi = {
  id: string;
  partenaire_id: string;
  rapports_id: string;
  objectif: number;
  unite: string;
  commentaire: string;
};

export type Equipement = {
  id: string;
  partenaire_id: string;
  date: string;
  vehicule_id: string;
  balise: boolean;
  camera: boolean;
  detecteur_de_fatigue: boolean;
};

export type Distance = {
  id: string;
  rapports_id: string;
  date: string;
  globals_id: string;
};

export type ControleCabine = {
  id: string;
  partenaire_id: string;
  date: string;
  file: string;
  commentaire: string;
};

export type PlanningCommunication = {
  id: string;
  partenaire_id: string;
  periode: string;
  theme: string;
  animateur: string;
};

export type Communication = {
  id: string;
  partenaire_id: string;
  planning_communication_id: string;
  video: string;
  pdf?: string;
  excel?: string;
  canal: string;
};

export type Scp = {
  id: string;
  partenaire_id: string;
  invariant_id: string;
  sanction: string;
  type: string;
  point_perdu: number;
};

export type TempsTravail = {
  id: string;
  partenaire_id: string;
  rapports_id: string;
  analyse_cause: string;
  action_prise: string;
  suivi: string;
};

export type TempsConduite = {
  id: string;
  partenaire_id: string;
  rapports_id: string;
  analyse_cause: string;
  action_prise: string;
  suivi: string;
};

export type TempsRepos = {
  id: string;
  partenaire_id: string;
  rapports_id: string;
  analyse_cause: string;
  action_prise: string;
  suivi: string;
};

export type ObjectifJournalier = {
  id: string;
  partenaire_id: string;
  objectif_journalier: string; // HH:MM:SS
};

export type ObjectifKpi = {
    id: string;
    partenaire_id: string;
    year: number;
    month: number; // -1 for yearly
    kpi_id: string;
    objectif: number;
    commentaire?: string;
}
