// Récupère toutes les données utiles depuis une session Pronote déjà connectée
// et les transforme en un format simple pour l'appli.
//
// Les dates sont renvoyées en "heure murale" (2026-10-27T08:00, sans fuseau) :
// Pawnote construit ses dates avec l'heure locale du serveur, on les relit de la
// même façon, donc l'heure affichée est exactement celle de Pronote, quel que
// soit le fuseau du serveur.
//
// Chaque partie est protégée : si l'emploi du temps échoue, les notes arrivent
// quand même, et l'erreur est signalée dans `errors`.

const pad = (n) => String(n).padStart(2, "0");
export const dISO = (d) => (d instanceof Date && !isNaN(d) ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : null);
export const dtISO = (d) => (d instanceof Date && !isNaN(d) ? `${dISO(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}` : null);
const addDays = (d, n) => { const x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; };
const mondayOf = (d) => addDays(new Date(d.getFullYear(), d.getMonth(), d.getDate()), -((d.getDay() + 6) % 7));

// GradeKind de Pawnote
const GRADE_LABEL = { 1: "Abs", 2: "Disp", 3: "N.Not", 4: "Inapte", 5: "N.Rdu", 6: "Abs", 7: "N.Rdu", 8: "Félicitations" };
const num = (gv) => (gv && gv.kind === 0 && typeof gv.points === "number" ? gv.points : null);
// note réellement comptée : normale, ou "absent/non rendu compte 0"
const counted = (gv) => {
  if (!gv) return null;
  if (gv.kind === 0) return gv.points;
  if (gv.kind === 6 || gv.kind === 7) return 0;
  return null;
};

export function stripHtml(html) {
  if (!html) return "";
  return String(html)
    .replace(/<\s*br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h\d)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, c) => String.fromCharCode(+c))
    .replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n")
    .trim();
}

// Identifiant stable d'un devoir : les identifiants Pronote peuvent changer d'une
// session à l'autre, donc on se base sur matière + date + début de la consigne.
export function homeworkKey(subject, deadline, text) {
  const s = `${subject}|${deadline}|${String(text).replace(/\s+/g, " ").trim().slice(0, 80)}`;
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return "hw" + (h >>> 0).toString(36);
}

function meal(m) {
  if (!m) return null;
  const names = (arr) => (arr || []).map((f) => f.name).filter(Boolean);
  const out = { entry: names(m.entry), main: names(m.main), side: names(m.side), fromage: names(m.fromage), dessert: names(m.dessert) };
  return Object.values(out).some((a) => a.length) ? out : null;
}

export async function collect(session, api, { actions = [], now = new Date() } = {}) {
  const errors = [];
  const safe = async (part, fn) => {
    try { return await fn(); }
    catch (e) { errors.push({ part, error: e?.name || "Error", message: String(e?.message || e).slice(0, 200) }); return null; }
  };
  const TL = api.TabLocation;
  const res = session.userResource || {};
  const tabs = res.tabs instanceof Map ? res.tabs : new Map();
  // Resource tabs describe period-based sections, not all accessible sections.
  // Timetable and assignments are advertised in user.authorizations.tabs.
  const authorizedTabs = session.user?.authorizations?.tabs;
  const canRead = (location) => Array.isArray(authorizedTabs) ? authorizedTabs.includes(location) : tabs.has(location);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const out = {
    version: 2,
    fetchedAt: now.toISOString(),
    user: { name: session.user?.name || "", className: res.className || "", school: res.establishmentName || "" },
    holidays: [],
    periods: [],
    defaultPeriod: null,
    colors: {},
    official: {},
    grades: [],
    lessons: [],
    lessonsRange: null,
    homework: [],
    homeworkRange: null,
    availability: { lessons: canRead(TL.Timetable), homework: canRead(TL.Assignments), notebook: canRead(TL.Notebook) },
    actions: [],
    notebook: null,
    menus: [],
    errors,
  };

  // ---- vacances
  out.holidays = (session.instance?.holidays || []).map((h) => ({ name: h.name, start: dISO(h.startDate), end: dISO(h.endDate) }));

  // ---- notes : chaque période déjà commencée
  const gtab = tabs.get(TL.Grades);
  if (gtab) {
    out.periods = gtab.periods.map((p) => ({ id: p.id, name: p.name, start: dISO(p.startDate), end: dISO(p.endDate) }));
    out.defaultPeriod = gtab.defaultPeriod?.id || null;
    for (const p of gtab.periods) {
      if (p.startDate && p.startDate > now) continue;
      const ov = await safe("notes · " + p.name, () => api.gradesOverview(session, p));
      if (!ov) continue;
      const off = { overall: num(ov.overallAverage), cls: num(ov.classAverage), subjects: {} };
      for (const s of ov.subjectsAverages || []) {
        const name = s.subject?.name;
        if (!name) continue;
        const outOf = num(s.outOf) || 20;
        const k = 20 / outOf;
        const sc = (v) => (v === null ? null : v * k);
        off.subjects[name] = { avg: sc(num(s.student)), cls: sc(num(s.class_average)), min: sc(num(s.min)), max: sc(num(s.max)) };
        if (s.backgroundColor && !out.colors[name]) out.colors[name] = s.backgroundColor;
      }
      out.official[p.id] = off;
      for (const g of ov.grades || []) {
        const outOf = num(g.outOf) || num(g.defaultOutOf) || 20;
        out.grades.push({
          id: g.id,
          subj: g.subject?.name || "?",
          title: (g.comment || "").trim() || "Évaluation",
          v: counted(g.value),
          status: g.value && g.value.kind !== 0 ? GRADE_LABEL[g.value.kind] || "–" : null,
          out: outOf,
          coef: typeof g.coefficient === "number" ? g.coefficient : 1,
          cls: num(g.average),
          min: num(g.min),
          max: num(g.max),
          date: dISO(g.date),
          period: p.id,
          bonus: !!g.isBonus,
          optional: !!g.isOptional,
          out20: !!g.isOutOf20,
          note: g.commentaireSurNote || null,
        });
      }
    }
  }

  // ---- emploi du temps : semaine en cours + 3 suivantes
  if (canRead(TL.Timetable)) {
    const from = mondayOf(today), to = addDays(from, 27);
    const tt = await safe("emploi du temps", async () => {
      const t = await api.timetableFromIntervals(session, from, to);
      api.parseTimetable(session, t, { withSuperposedCanceledClasses: false, withCanceledClasses: true, withPlannedClasses: true });
      return t;
    });
    if (tt) {
      out.lessonsRange = { from: dISO(from), to: dISO(to) };
      for (const c of tt.classes || []) {
        const base = { id: c.id, start: dtISO(c.startDate), end: dtISO(c.endDate), color: c.backgroundColor || null, note: c.notes || null };
        if (c.is === "lesson") {
          out.lessons.push({
            ...base, kind: "lesson",
            subj: c.subject?.name || "Cours",
            teachers: c.teacherNames || [], rooms: c.classrooms || [], groups: c.groupNames || [],
            canceled: !!c.canceled, status: c.status || null, test: !!c.test, exempted: !!c.exempted,
          });
        } else if (c.is === "activity") {
          out.lessons.push({ ...base, kind: "activity", subj: c.title || "Activité", teachers: c.attendants || [], rooms: [], groups: [], canceled: false, status: null, test: false, exempted: false });
        } else if (c.is === "detention") {
          out.lessons.push({ ...base, kind: "detention", subj: c.title || "Retenue", teachers: c.teacherNames || [], rooms: c.classrooms || [], groups: [], canceled: false, status: "Retenue", test: false, exempted: false });
        }
      }
      out.lessons.sort((a, b) => (a.start < b.start ? -1 : 1));
    }
  }

  // ---- devoirs (+ cases cochées en attente)
  if (canRead(TL.Assignments)) {
    const from = addDays(today, -3), to = addDays(today, 35);
    const list = await safe("devoirs", () => api.assignmentsFromIntervals(session, from, to));
    if (list) {
      out.homeworkRange = { from: dISO(from), to: dISO(to) };
      const items = list.map((a) => {
        const subj = a.subject?.name || "?";
        const due = dISO(a.deadline);
        const text = stripHtml(a.description);
        return { raw: a, hw: { id: homeworkKey(subj, due, text), subj, due, text, done: !!a.done, color: a.backgroundColor || null, files: (a.attachments || []).length } };
      });
      for (const act of Array.isArray(actions) ? actions.slice(0, 50) : []) {
        const it = items.find((x) => x.hw.id === act.key);
        if (!it) { out.actions.push({ key: act.key, ok: false, reason: "introuvable" }); continue; }
        if (it.hw.done === !!act.done) { out.actions.push({ key: act.key, ok: true }); continue; }
        const ok = await safe("cocher un devoir", async () => { await api.assignmentStatus(session, it.raw.id, !!act.done); return true; });
        if (ok) it.hw.done = !!act.done;
        out.actions.push({ key: act.key, ok: !!ok });
      }
      out.homework = items.map((x) => x.hw).sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));
    }
  }

  // ---- vie scolaire
  const ntab = tabs.get(TL.Notebook);
  if (ntab && canRead(TL.Notebook)) {
    const started = ntab.periods.filter((p) => !p.startDate || p.startDate <= now);
    const period = ntab.defaultPeriod || started[started.length - 1] || ntab.periods[0];
    if (period) {
      const nb = await safe("vie scolaire", () => api.notebook(session, period));
      if (nb) {
        out.notebook = {
          period: period.name,
          absences: (nb.absences || []).map((a) => ({
            start: dtISO(a.startDate), end: dtISO(a.endDate), justified: !!a.justified,
            hours: (a.hoursMissed || 0) + (a.minutesMissed || 0) / 60, days: a.daysMissed || 0, reason: a.reason || null,
          })),
          delays: (nb.delays || []).map((d) => ({ date: dtISO(d.date), minutes: d.minutes || 0, justified: !!d.justified, reason: d.reason || d.justification || null })),
          punishments: (nb.punishments || []).map((p) => ({ title: p.title, date: dISO(p.dateGiven), reasons: p.reasons || [], giver: p.giver || "" })),
        };
      }
    }
  }

  // Pas de requête cantine : le lycée ne publie pas ces informations.
  // Le champ menus vide est conservé pour la compatibilité des données.

  return out;
}

