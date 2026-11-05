// Vérifie la collecte des données sur le faux Pronote : npm test
import assert from "node:assert/strict";
import * as api from "./mock-pawnote.js";
import { collect, stripHtml, homeworkKey } from "../lib/collect.js";


const s = api.createSessionHandle();
await api.loginQrCode(s, { pin: "1234", qr: { jeton: "MOCK-JETON" } });
const d = await collect(s, api);

assert.equal(d.errors.length, 0, "aucune erreur");
assert.equal(d.periods.length, 3);
assert.ok(d.grades.length > 10, "des notes");
assert.ok(d.grades.some((g) => g.v === null && g.status === "Abs"), "absence à une évaluation");
assert.ok(d.grades.some((g) => g.bonus) && d.grades.some((g) => g.optional), "bonus et facultative");
assert.match(d.lessons[0].start, /^\d{4}-\d\d-\d\dT\d\d:\d\d$/, "dates en heure murale");
assert.ok(d.holidays.length >= 1);
assert.ok(d.homework.every((h) => !/<|&nbsp;/.test(h.text)), "HTML retiré des devoirs");
assert.ok(d.notebook && d.notebook.delays.length === 2);
assert.equal(d.menus.length, 0, "la cantine n'est plus collectée");

const key = d.homework[0].id;
const d2 = await collect(s, api, { actions: [{ key, done: true }] });
assert.deepEqual(d2.actions, [{ key, ok: true }]);
assert.equal(d2.homework.find((h) => h.id === key).done, true, "devoir coché");

assert.equal(stripHtml("<p>a&nbsp;b</p><ul><li>x</li></ul>"), "a b\n• x");
assert.equal(homeworkKey("M", "2026-01-01", "abc"), homeworkKey("M", "2026-01-01", "abc  "));
console.log("✓ tous les tests passent");

