export type ImantasApp = {
  id: "home" | "vacation" | "contracts" | "property" | "savings" | "news" | "music" | "together" | "bible" | "prayer" | "profile";
  name: string;
  url: string;
  description: string;
  requiresAuth: boolean;
};

export const HOME_URL = "https://home.imantas.de";
export const AUTH_URL = "https://auth.imantas.de";

export const apps: readonly ImantasApp[] = [
  {
    id: "home",
    name: "Meine Apps",
    url: HOME_URL,
    description: "Deine IMANTAS-Apps",
    requiresAuth: false
  },
  {
    id: "vacation",
    name: "Urlaubsplaner",
    url: "https://vacation.imantas.de",
    description: "Urlaub, Überstunden und Feiertage planen",
    requiresAuth: true
  },
  {
    id: "contracts",
    name: "Vertragsmanager",
    url: "https://contracts.imantas.de",
    description: "Verträge, Kosten und Fristen im Blick",
    requiresAuth: true
  },
  {
    id: "property",
    name: "ImmoPlan",
    url: "https://property.imantas.de",
    description: "Immobilienkredit und tragbaren Kaufpreis berechnen",
    requiresAuth: true
  },
  {
    id: "savings",
    name: "Savings",
    url: "https://savings.imantas.de",
    description: "Ersparnisse und Vermögensverlauf privat verfolgen",
    requiresAuth: true
  },
  {
    id: "news",
    name: "Briefing",
    url: "https://news.imantas.de",
    description: "Dein persönlicher Nachrichtenüberblick",
    requiresAuth: true
  },
  {
    id: "music",
    name: "Klaviertraining",
    url: "https://music.imantas.de",
    description: "Harmonie hören, verstehen und üben",
    requiresAuth: true
  },
  {
    id: "together",
    name: "Together",
    url: "https://together.imantas.de",
    description: "Gemeinsame Notizen, Aufgaben und Boards",
    requiresAuth: true
  },
  {
    id: "bible",
    name: "Bibel",
    url: "https://bible.imantas.de",
    description: "Bibel in verschiedenen Übersetzungen lesen",
    requiresAuth: false
  },
  {
    id: "prayer",
    name: "Gebet",
    url: "https://prayer.imantas.de",
    description: "Ein privater Ort für Gebetsanliegen",
    requiresAuth: true
  },
  {
    id: "profile",
    name: "Portfolio",
    url: "https://www.imantas.de",
    description: "Öffentliches Produkt- und Ingenieurprofil",
    requiresAuth: false
  }
] as const;

export function getApp(id: ImantasApp["id"]) {
  return apps.find((app) => app.id === id);
}
