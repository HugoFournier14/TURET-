export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  specs: string[];
  focusArea: string;
  cameraAngle: { x: number; y: number; z: number };
  explodeTarget: number;
}

export interface ClientReview {
  id: string;
  author: string;
  badge: string;
  location: string;
  projectType: string;
  dateLabel: string;
  rating: number;
  quote: string;
}

export interface DiagnosticOption {
  id: string;
  label: string;
  summary: string;
  standards: string[];
  timeline: string;
  equipment: string;
}

export const COMPANY_INFO = {
  brand: "L'Électricien Turet",
  owner: 'Mathis Turet',
  legalForm: 'SARL (immatriculée au RCS de Caen)',
  founded: '30 novembre 2022',
  siret: '922 010 822 00018',
  ape: '43.21A — Travaux d’installation électrique dans tous locaux',
  address: '13 bis Ancienne Route de Caen, 14390 Cabourg',
  phoneDisplay: '07 81 98 33 30',
  phoneHref: 'tel:+33781983330',
  hoursWeek: 'Lun – Ven : 8h00 – 18h00',
  hoursSat: 'Samedi : 9h00 – 12h00',
  hoursNote: 'Appel conseillé avant déplacement — interventions fréquentes sur chantier.',
  serviceArea: ['Cabourg', 'Houlgate', 'Dives-sur-Mer', 'Merville-Franceville', 'Varaville', 'Caen'],
};

export const SERVICES: ServiceItem[] = [
  {
    id: 'electricite-generale',
    number: '01.',
    title: 'Électricité générale & dépannage',
    subtitle: 'Tableaux électriques · NF C 15-100 · Courant fort & faible',
    description:
      'Mise en sécurité et conformité complète de vos installations en neuf comme en rénovation. Remplacement de tableaux électriques haute fiabilité, recherche de pannes et entretien pour particuliers et professionnels.',
    specs: ['Remplacement tableau modulaire', 'Mise aux normes NF C 15-100', 'Dépannage & recherche de panne'],
    focusArea: 'Architecture tableau & répartiteurs cuivre',
    cameraAngle: { x: 0.4, y: 0.15, z: 5.4 },
    explodeTarget: 0.85,
  },
  {
    id: 'domotique-securite',
    number: '02.',
    title: 'Domotique & sécurité',
    subtitle: 'Pilotage connecté · Alarmes intrusion & techniques',
    description:
      'Centralisez vos volets, ouvrants, scénarios de présence et systèmes de protection. Installation d’alarmes intrusion fiables et détecteurs techniques pour sécuriser résidences principales et secondaires sur la Côte Fleurie.',
    specs: ['Scénarios pilotés à distance', 'Alarmes intrusion & techniques', 'Gestion résidences secondaires'],
    focusArea: 'Modules communicants & bus de commande',
    cameraAngle: { x: -2.2, y: 0.8, z: 4.9 },
    explodeTarget: 0.65,
  },
  {
    id: 'confort-thermique',
    number: '03.',
    title: 'Confort thermique & ventilation',
    subtitle: 'Chauffage électrique · Chauffe-eau · VMC & aspiration centralisée',
    description:
      'Optimisez votre confort intérieur et maîtrisez vos consommations grâce à des radiateurs à inertie pilotés, chauffe-eau électriques, solaires ou thermodynamiques, VMC performantes et réseaux d’aspiration centralisée.',
    specs: ['Chauffage électrique piloté', 'Chauffe-eau thermodynamique & solaire', 'VMC & aspiration centralisée'],
    focusArea: 'Régulation thermique & lignes dédiées',
    cameraAngle: { x: 2.3, y: 1.0, z: 4.8 },
    explodeTarget: 0.45,
  },
  {
    id: 'eclairage-architectural',
    number: '04.',
    title: 'Éclairage intérieur & extérieur',
    subtitle: 'Luminaires architecturaux · Façades · Jardins',
    description:
      'Sublimez les volumes intérieurs et les façades normandes : pose de lanternes extérieures étanches, spots encastrés, rubans LED indirects et balisages de terrasse avec appareillage durable adapté au climat marin.',
    specs: ['Lanternes & appliques de façade', 'Éclairage architectural intérieur', 'Appareillage résistant air marin'],
    focusArea: 'Circuits d’éclairage basse consommation',
    cameraAngle: { x: 0.0, y: 1.85, z: 4.6 },
    explodeTarget: 0.25,
  },
];

export const CLIENT_REVIEWS: ClientReview[] = [
  {
    id: 'chesneau',
    author: 'Isabelle Chesneau',
    badge: '7 avis · 4 photos',
    location: 'Houlgate',
    projectType: 'Rénovation maison complète',
    dateLabel: 'Visité en novembre',
    rating: 5,
    quote:
      'Mathis Turet a participé activement à la rénovation de notre maison à Houlgate, toujours disponible, aimable et professionnel, nous recommandons les yeux fermés.',
  },
  {
    id: 'romain',
    author: 'Romain B',
    badge: 'Local Guide · 25 avis',
    location: 'Cabourg',
    projectType: 'Éclairage façade & raccordement',
    dateLabel: 'Visité en août',
    rating: 5,
    quote:
      'Nous avons missionné cette entreprise pour la pose en façade d’une lanterne extérieure et son apport en électricité et nous sommes pleinement satisfaits de leur travail… ponctualité, professionnalisme et sympathie sont les maîtres mots.',
  },
  {
    id: 'greard',
    author: 'Laetitia Gréard',
    badge: 'Local Guide · 17 avis',
    location: 'Côte Fleurie',
    projectType: 'Intervention en urgence',
    dateLabel: 'Visité en mai',
    rating: 5,
    quote:
      'Merci à Mr Turet pour son intervention en urgence, sympathique, réactif, très professionnel, avec son jeune apprenti qui lui aussi fait du bon travail. Merci à vous 2.',
  },
  {
    id: 'matusiak',
    author: 'Laury Matusiak',
    badge: 'Local Guide · 13 avis',
    location: 'Secteur Cabourg',
    projectType: 'Construction neuve',
    dateLabel: 'Visité en juin 2025',
    rating: 5,
    quote:
      'Un grand merci à électricien Turet pour son excellent travail sur notre construction ! Tout a été réalisé avec beaucoup de soin et de professionnalisme.',
  },
  {
    id: 'zeitoun',
    author: 'Sigpan Zeitoun',
    badge: 'Local Guide · 22 avis',
    location: 'Cabourg',
    projectType: 'Remplacement tableau électrique',
    dateLabel: 'Visité en février 2025',
    rating: 5,
    quote:
      'Nous a changé notre tableau électrique : intervention rapide, très pro et à prix raisonnable ! À recommander !!',
  },
];

export const DIAGNOSTIC_OPTIONS: DiagnosticOption[] = [
  {
    id: 'tableau',
    label: 'Tableau & Mise aux normes',
    summary: 'Remplacement complet du tableau de répartition, protections différentielles 30 mA Type A/AC et repérage clair des circuits.',
    standards: ['Conformité NF C 15-100', 'Test différentiel & prise de terre', 'Repérage circuit par circuit'],
    timeline: '1 à 2 jours sur place',
    equipment: 'Coffret modulaire professionnel, disjoncteurs & parafoudre selon exposition',
  },
  {
    id: 'renovation',
    label: 'Rénovation ou Neuf complet',
    summary: 'Distribution intégrale courant fort & courant faible (RJ45), pieuvre ou encastré soigné, appareillage complet et mise en service.',
    standards: ['Plan de câblage sur mesure', 'Lignes dédiées cuisine & chauffe-eau', 'Attestation de conformité'],
    timeline: 'Selon surface (planifié en coordination chantier)',
    equipment: 'Gaines ICTA, câblage cuivre certifié, appareillage encastré ou étanche',
  },
  {
    id: 'domotique',
    label: 'Domotique, Alarme & Confort',
    summary: 'Pilotage connecté du chauffage, des volets et de l’alarme intrusion, idéal pour optimiser et sécuriser votre bien à distance.',
    standards: ['Pilotage smartphone sécurisé', 'Zones alarme configurables', 'Programmation horaire chauffage'],
    timeline: '1 à 3 jours selon équipements',
    equipment: 'Modules domotiques filaires/radio, centrale d’alarme, thermostats connectés',
  },
  {
    id: 'depannage',
    label: 'Dépannage & Éclairage extérieur',
    summary: 'Recherche de défaut électrique, remise en service rapide ou pose de luminaires de façade et jardin adaptés au littoral.',
    standards: ['Diagnostic sécurité immédiat', 'Étanchéité IP65 littoral', 'Devis transparent avant travaux'],
    timeline: 'Intervention rapide Cabourg & environs',
    equipment: 'Appareillage étanche marine, lanternes architecturales, protections dédiées',
  },
];
