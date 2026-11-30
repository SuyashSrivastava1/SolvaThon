import problemStatementsData from "./problemStatements.json";

export interface ProblemStatement {
  id: string;
  psNumber: number;
  themeId: string;
  themeTitle: string;
  themeNumber: number;
  title: string;
  track: string;
  icon: string;
  color: string;
  tags: string[];
  mode: "hardware" | "software" | "both";
  description: string;
  detailedDescription: string;
  challenges: string[];
  requirements: string[];
  guidelines: string[];
  expectedOutputs?: string[];
}

export interface Theme {
  id: string;
  slug: string;
  legacySlugs?: string[];
  number: number;
  title: string;
  shortTitle: string;
  icon: string;
  color: string;
  description: string;
  detailedDescription: string;
  problemStatements: ProblemStatement[];
}

export const allProblemStatements: ProblemStatement[] = problemStatementsData as unknown as ProblemStatement[];

export const themes: Theme[] = [
  {
    id: "theme-1",
    slug: "smart-asset-tracking-logistics-mobility",
    legacySlugs: ["smart-hostel-monitoring"],
    number: 1,
    title: "SMART ASSET TRACKING, LOGISTICS AND MOBILITY",
    shortTitle: "Smart Asset Tracking & Mobility",
    icon: "luggage",
    color: "#38bdf8",
    description: "Hostel luggage deposit, storage, and retrieval systems, intelligent asset discovery (FindX), and coordinated medical transport.",
    detailedDescription: "Addresses residential mobility and asset tracking: automated luggage storage during semester breaks, AI-driven lost-and-found recovery across campus facilities, and coordinated medical ambulance drop-off logistics.",
    problemStatements: allProblemStatements.filter((ps) => ps.themeId === "theme-1"),
  },
  {
    id: "theme-2",
    slug: "intelligent-infrastructure-facility-management",
    legacySlugs: ["water-intelligence-sustainability"],
    number: 2,
    title: "INTELLIGENT INFRASTRUCTURE, FACILITY MANAGEMENT AND EMERGENCY PREPAREDNESS",
    shortTitle: "Infrastructure & Facility Management",
    icon: "fact_check",
    color: "#22d3ee",
    description: "AI-based visible infrastructure defect detection, shared-facility cleanliness & water conservation, and monsoon drainage inspection.",
    detailedDescription: "Combines computer-vision-based structural defect detection with maintenance workflows, hygiene and water-leak monitoring in common areas, and drainage maintenance for monsoon preparedness.",
    problemStatements: allProblemStatements.filter((ps) => ps.themeId === "theme-2"),
  },
  {
    id: "theme-3",
    slug: "sustainable-resource-water-waste-management",
    legacySlugs: ["energy-environment-conservation"],
    number: 3,
    title: "SUSTAINABLE RESOURCE, WATER AND WASTE MANAGEMENT",
    shortTitle: "Sustainable Resource, Water & Waste Management",
    icon: "bolt",
    color: "#10b981",
    description: "Electricity wastage reduction in rooms, automated hostel water tank level sensing, and dog shelter food-waste tracking and analytics.",
    detailedDescription: "Focuses on environmental sustainability: reducing unnecessary electricity consumption, real-time water storage availability alerts, and weighing and tracking food waste at shelters.",
    problemStatements: allProblemStatements.filter((ps) => ps.themeId === "theme-3"),
  },
  {
    id: "theme-4",
    slug: "hostel-safety-compliance-incident-intelligence",
    legacySlugs: ["security-incident-investigation"],
    number: 4,
    title: "HOSTEL SAFETY, COMPLIANCE AND INCIDENT INTELLIGENCE",
    shortTitle: "Safety, Compliance & Incident Intelligence",
    icon: "shield",
    color: "#f59e0b",
    description: "Hostel fire safety & emergency evacuation guidance, disciplinary repeat-offender tracking, and AI-powered aggregate incident analytics (DisciplineX).",
    detailedDescription: "Addresses resident safety, compliance, and emergency preparedness: dynamic fire evacuation routing, student code of conduct tracking, and privacy-preserving aggregate incident intelligence.",
    problemStatements: allProblemStatements.filter((ps) => ps.themeId === "theme-4"),
  },
  {
    id: "theme-5",
    slug: "student-engagement-wellbeing-digital-experience",
    legacySlugs: ["student-wellbeing-counselling"],
    number: 5,
    title: "STUDENT ENGAGEMENT, WELLBEING AND DIGITAL HOSTEL EXPERIENCE",
    shortTitle: "Student Engagement & Digital Experience",
    icon: "celebration",
    color: "#ec4899",
    description: "Automated student birthday wishes, structured event satisfaction feedback (Student Happiness Index), and centralized achievement sharing.",
    detailedDescription: "Promotes positive residential culture: scheduled birthday greetings, post-activity sentiment monitoring, and a unified forum for club activities and student achievements.",
    problemStatements: allProblemStatements.filter((ps) => ps.themeId === "theme-5"),
  },
];

export function getThemeBySlug(slug: string): Theme | undefined {
  const s = slug.toLowerCase();
  return themes.find(
    (t) =>
      t.slug.toLowerCase() === s ||
      t.id.toLowerCase() === s ||
      t.legacySlugs?.some((ls) => ls.toLowerCase() === s)
  );
}

export function getProblemStatementById(id: string): ProblemStatement | undefined {
  return allProblemStatements.find((ps) => ps.id.toLowerCase() === id.toLowerCase());
}
