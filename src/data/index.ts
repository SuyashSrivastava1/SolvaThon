export const eventDetails = {
  name: "Hostle Solvathon",
  date: "November 15-16, 2026",
  description: "A 24-hour hackathon to solve real-world hostel management problems. Compete, innovate, and win amazing prizes!"
};

import problemStatementsData from "./problemStatements.json";

import committeeData from "./committee.json";
import timelineData from "./timeline.json";

import chiefGuestData from "./chiefGuest.json";
import prizesData from "./prizes.json";
import eventConfigData from "./eventConfig.json";
import hostelTeamData from "./hostelTeam.json";
import faqsData from "./faqs.json";

export const problemStatements = problemStatementsData;
export const committee = committeeData;
export const timeline = timelineData;
export const chiefGuest = chiefGuestData;
export const prizes = prizesData;
export const eventConfig = eventConfigData;
export const hostelTeam = hostelTeamData;
export const hostleTeam = hostelTeamData;
export const faqs = faqsData;

export { themes, allProblemStatements, getThemeBySlug, getProblemStatementById } from "./themes";
export type { Theme, ProblemStatement } from "./themes";



