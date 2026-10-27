// Faux Pronote pour tester sans compte réel (CARNET_MOCK=1).
// Reproduit la forme des objets de Pawnote 1.6 et la rotation du jeton :
// chaque connexion invalide l'ancien jeton, comme le vrai Pronote.
import fs from "node:fs";

const FILE = process.env.CARNET_MOCK_FILE || "/tmp/carnet-mock.json";
const load = () => { try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch { return { token: null, done: {} }; } };
const store = (s) => fs.writeFileSync(FILE, JSON.stringify(s));

export const TabLocation = { Grades: 198, Resources: 89, Assignments: 88, Timetable: 16, Evaluations: 201, Account: 49, Presence: 7, News: 8, Notebook: 19, Discussions: 131, Gradebook: 13, Menus: 10 };
export const AccountKind = { STUDENT: 6, PARENT: 7, TEACHER: 8 };

class BadCredentialsError extends Error { constructor() { super("Unable to resolve the challenge"); this.name = "BadCredentialsError"; } }

const addDays = (d, n) => { const x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; };
const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const at = (d, h, m) => { const x = new Date(d.getTime()); x.setHours(h, m, 0, 0); return x; };
const gv = (points, kind = 0) => ({ kind, points });
const subj = (name) => ({ id: "S-" + name, name, inGroups: false });

const T = today();
const P1 = { id: "P1", name: "Trimestre 1", kind: 1, startDate: new Date(T.getFullYear() - (T.getMonth() < 8 ? 1 : 0), 8, 1), endDate: new Date(T.getFullYear() + (T.getMonth() < 8 ? 0 : 1), 10, 30) };
const P2 = { id: "P2", name: "Trimestre 2", kind: 1, startDate: addDays(P1.endDate, 1), endDate: addDays(P1.endDate, 100) };
const P3 = { id: "P3", name: "Trimestre 3", kind: 1, startDate: addDays(P2.endDate, 1), endDate: addDays(P2.endDate, 120) };

const COLORS = { "FRANCAIS": "#ff7b9c", "MATHEMATIQUES": "#7b8bff", "PHYSIQUE-CHIMIE": "#3fd0e0", "SC. ECONO.& SOCIALES": "#ffb547", "HISTOIRE-GEOGRAPHIE": "#c58bff", "ANGLAIS LV1": "#4fd18b", "ESPAGNOL LV2": "#ff9f5a", "ENSEIGN.SCIENTIFIQUE": "#5ac8fa", "ED.PHYSIQUE & SPORT.": "#a3e635" };
// [matière, commentaire, note|kind, sur, coef, classe, min, max, il y a N jours, options]
const G = [
  ["FRANCAIS", "Commentaire de texte", 13, 20, 2, 11.2, 5, 17, 38],
  ["FRANCAIS", "Contrôle de lecture", 16, 20, 1, 12.8, 4, 19, 20],
  ["MATHEMATIQUES", "Interro second degré", 8, 10, 1, 6.1, 2, 10, 40, { out20: true }],
  ["MATHEMATIQUES", "DS Suites", 14.5, 20, 2, 10.9, 3.5, 19.5, 25],
  ["MATHEMATIQUES", "Bonus calcul mental", 15, 20, 1, 12, 5, 20, 12, { bonus: true }],
  ["MATHEMATIQUES", "DS Dérivation", 12, 20, 2, 9.8, 2, 18, 6],
  ["PHYSIQUE-CHIMIE", "TP Spectrophotométrie", 15, 20, 1, 13, 8, 18, 33],
  ["PHYSIQUE-CHIMIE", "DS Cinématique", 9.5, 20, 2, 9.1, 2, 17, 18],
  ["PHYSIQUE-CHIMIE", "Interro facultative", 7, 20, 1, 11, 2, 18, 5, { optional: true }],
  ["SC. ECONO.& SOCIALES", "DS Le marché", 15.5, 20, 2, 11.3, 4, 18, 12],
  ["HISTOIRE-GEOGRAPHIE", "Composition", 10, 20, 2, 10.8, 4, 16, 14],
  ["ANGLAIS LV1", "Oral", 16, 20, 1, 13.1, 8, 19, 28],
  ["ESPAGNOL LV2", "Expression écrite", 12, 20, 1, 11.7, 6, 17, 26],
  ["ESPAGNOL LV2", "Interro vocabulaire", [1], 20, 1, 13, 4, 20, 9],
  ["ENSEIGN.SCIENTIFIQUE", "Projet climat", 15, 20, 1, 13.4, 9, 18, 22],
];

function avg(list) {
  let n = 0, d = 0;
  for (const g of list) { if (g.value.kind !== 0 || g.isBonus || g.isOptional) continue; const k = g.isOutOf20 ? 20 / g.outOf.points : 1; n += g.value.points * k * g.coefficient; d += (g.isOutOf20 ? 20 : g.outOf.points) * g.coefficient; }
  return d ? (n / d) * 20 : null;
}

function makeSession() {
  return {
    information: {}, instance: {
      holidays: [
        { id: "H1", name: "Vacances de la Toussaint", startDate: new Date(2026, 9, 17), endDate: new Date(2026, 10, 1) },
        { id: "H2", name: "Vacances de Noël", startDate: new Date(2026, 11, 19), endDate: new Date(2027, 0, 3) },
      ], nextBusinessDay: addDays(T, 1),
    },
    user: { name: "MARTIN Léa", resources: [] },
    userResource: {
      id: "R1", kind: 6, name: "MARTIN Léa", className: "1G3", establishmentName: "Lycée de démonstration",
      tabs: new Map([
        [TabLocation.Grades, { location: 198, periods: [P1, P2, P3], defaultPeriod: P1 }],
        [TabLocation.Timetable, { location: 16, periods: [] }],
        [TabLocation.Assignments, { location: 88, periods: [] }],
        [TabLocation.Notebook, { location: 19, periods: [P1, P2, P3], defaultPeriod: P1 }],
        [TabLocation.Menus, { location: 10, periods: [] }],
      ]),
    },
  };
}

export const createSessionHandle = () => makeSession();

function issue(s) { s.token = "TOK-" + Math.random().toString(36).slice(2, 12); store(s); return s.token; }
const info = (token) => ({ url: "https://0000000a.index-education.net/pronote", token, username: "lea.martin", kind: 6, navigatorIdentifier: "NAV-1" });

export async function loginQrCode(session, { pin, qr }) {
  if (qr.jeton !== "MOCK-JETON" || pin !== "1234") throw new BadCredentialsError();
  const s = load();
  return info(issue(s));
}

export async function loginToken(session, auth) {
  const s = load();
  if (!s.token || auth.token !== s.token) throw new BadCredentialsError();
  if (process.env.CARNET_MOCK_SLOW) await new Promise((r) => setTimeout(r, +process.env.CARNET_MOCK_SLOW));
  return info(issue(s));
}

export async function gradesOverview(session, period) {
  if (period.id !== "P1") return { subjectsAverages: [], grades: [] };
  const grades = G.map((g, i) => ({
    id: "G" + i, subject: subj(g[0]),
    value: Array.isArray(g[2]) ? gv(0, g[2][0]) : gv(g[2]),
    outOf: gv(g[3]), coefficient: g[4], average: gv(g[5]), min: gv(g[6]), max: gv(g[7]),
    date: addDays(T, -g[8]), comment: g[1], isBonus: !!g[9]?.bonus, isOptional: !!g[9]?.optional, isOutOf20: !!g[9]?.out20,
  }));
  const names = [...new Set(G.map((g) => g[0]))];
  const subjectsAverages = names.map((n) => ({ subject: subj(n), backgroundColor: COLORS[n], student: gv(+(avg(grades.filter((g) => g.subject.name === n)) || 0).toFixed(2)), class_average: gv(11.5), min: gv(6), max: gv(17.8), outOf: gv(20) }));
  return { subjectsAverages, grades, overallAverage: undefined, classAverage: undefined };
}

const TT = {
  1: [["MATHEMATIQUES", 8, 0, 10, 0, "S204"], ["FRANCAIS", 10, 15, 11, 15, "B112"], ["ANGLAIS LV1", 11, 15, 12, 15, "B008"], ["PHYSIQUE-CHIMIE", 13, 30, 15, 30, "Labo 2"]],
  2: [["HISTOIRE-GEOGRAPHIE", 8, 0, 9, 0, "A101"], ["SC. ECONO.& SOCIALES", 9, 0, 11, 0, "B204"], ["ESPAGNOL LV2", 11, 15, 12, 15, "B010"], ["ED.PHYSIQUE & SPORT.", 14, 0, 16, 0, "Gymnase"]],
  3: [["MATHEMATIQUES", 8, 0, 10, 0, "S204", { test: true }], ["ENSEIGN.SCIENTIFIQUE", 10, 15, 12, 15, "Labo 1"]],
  4: [["FRANCAIS", 8, 0, 10, 0, "B112"], ["PHYSIQUE-CHIMIE", 10, 15, 12, 15, "Labo 3", { status: "Changement de salle" }], ["SC. ECONO.& SOCIALES", 14, 30, 16, 30, "B204"]],
  5: [["ESPAGNOL LV2", 8, 0, 9, 0, "B010"], ["HISTOIRE-GEOGRAPHIE", 9, 0, 11, 0, "A101"], ["ANGLAIS LV1", 13, 30, 14, 30, "B008", { canceled: true, status: "Prof. absent" }]],
};

export async function timetableFromIntervals(session, from, to) {
  const classes = [];
  for (let d = new Date(from); d <= to; d = addDays(d, 1)) {
    const hol = session.instance.holidays.find((h) => d >= h.startDate && d <= h.endDate);
    if (hol) continue;
    for (const c of TT[d.getDay()] || []) {
      const o = c[6] || {};
      classes.push({ is: "lesson", id: "C" + classes.length, startDate: at(d, c[1], c[2]), endDate: at(d, c[3], c[4]), subject: subj(c[0]), backgroundColor: COLORS[c[0]], teacherNames: ["M. Prof"], classrooms: [c[5]], groupNames: [], canceled: !!o.canceled, status: o.status, test: !!o.test, exempted: false, kind: 0, blockLength: 4, blockPosition: 0, weekNumber: 1 });
    }
  }
  return { classes, absences: {}, withCanceledClasses: true };
}
export function parseTimetable() {}

export async function assignmentsFromIntervals() {
  const s = load();
  const A = [
    ["MATHEMATIQUES", 1, "<p>Exercices 34, 35 et 41 p.&nbsp;112 (dérivation)</p>"],
    ["FRANCAIS", 1, "Lire l'acte II scène 3<br>et relever les procédés comiques"],
    ["PHYSIQUE-CHIMIE", 2, "Finir le compte rendu du TP titrage"],
    ["SC. ECONO.& SOCIALES", 3, "<ul><li>Préparer l'étude de document</li><li>Lire le chapitre 4</li></ul>"],
    ["HISTOIRE-GEOGRAPHIE", 6, "Réviser le chapitre 2 pour le DS"],
  ];
  return A.map((a, i) => ({ id: "A" + i, subject: subj(a[0]), description: a[2], backgroundColor: COLORS[a[0]], done: !!s.done["A" + i], deadline: addDays(T, a[1]), attachments: [], themes: [], difficulty: 0, return: { kind: 0, canUpload: false } }));
}
export async function assignmentStatus(session, id, done) { const s = load(); s.done[id] = done; store(s); }

export async function notebook() {
  return {
    absences: [{ id: "AB1", startDate: at(addDays(T, -15), 8, 0), endDate: at(addDays(T, -15), 12, 15), justified: true, opened: false, daysMissed: 0, hoursMissed: 4, minutesMissed: 15, reason: "Médical" }],
    delays: [{ id: "D1", date: at(addDays(T, -8), 8, 0), minutes: 10, justified: false, reason: null }, { id: "D2", date: at(addDays(T, -2), 13, 30), minutes: 5, justified: true, reason: "Transport" }],
    punishments: [], observations: [], precautionaryMeasures: [],
  };
}

export async function menus(session, date) {
  const mon = addDays(date, -((date.getDay() + 6) % 7));
  const M = [["Carottes râpées", "Poulet basquaise", "Riz", "Yaourt"], ["Salade de lentilles", "Lasagnes", "Salade verte", "Pomme"], ["Œuf mayo", "Poisson pané", "Purée", "Crème dessert"], ["Taboulé", "Chili sin carne", "Riz", "Fromage blanc"], ["Betteraves", "Steak haché", "Frites", "Tarte aux pommes"]];
  const food = (n) => [{ name: n, allergens: [], labels: [] }];
  return { containsLunch: true, containsDinner: false, days: M.map((m, i) => ({ date: addDays(mon, i), lunch: { entry: food(m[0]), main: food(m[1]), side: food(m[2]), dessert: food(m[3]) } })) };
}
