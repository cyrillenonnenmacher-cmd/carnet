// Outils communs aux fonctions /api : vérification du code d'accès,
// lecture du corps JSON, traduction des erreurs Pronote en messages clairs.
// Rien n'est jamais journalisé à part le type d'erreur : ni jeton, ni identifiant.

export async function getApi() {
  if (process.env.CARNET_MOCK === "1") return import("../dev/mock-pawnote.js");
  // Pawnote 1.6.2 + corrections Pronote 2026 (voir dev/patch-pawnote.mjs)
  return import("./pawnote-2026.mjs");
}

export function codeOk(req) {
  const need = process.env.CARNET_CODE;
  if (!need) return true;
  return String(req.headers["x-carnet-code"] || "") === need;
}

const ERRORS = {
  BadCredentialsError: [401, "reauth", "Pronote a refusé la connexion. Le jeton a expiré : reconnecte-toi avec un nouveau QR code."],
  AuthenticateError: [401, "reauth", "Pronote a refusé la connexion. Reconnecte-toi avec un nouveau QR code."],
  AccessDeniedError: [403, "denied", "Pronote refuse l'accès à ce compte."],
  AccountDisabledError: [403, "disabled", "Ce compte Pronote est désactivé."],
  SuspendedIPError: [403, "ip", "Pronote a temporairement bloqué l'adresse du serveur. Réessaie plus tard."],
  RateLimitedError: [429, "ratelimit", "Trop de connexions d'affilée. Attends quelques minutes."],
  BusyPageError: [503, "unavailable", "Pronote est momentanément indisponible."],
  PageUnavailableError: [503, "unavailable", "Le serveur Pronote ne répond pas ou l'adresse est mauvaise."],
  QrRefused: [401, "qr", "Connexion refusée : le code à 4 chiffres est faux, ou le QR code a expiré. Génère un nouveau QR dans Pronote et réessaie tout de suite."],
  SecurityError: [409, "security", "Ton lycée demande une double authentification (code PIN de connexion). Ce n'est pas encore géré par Carnet."],
};

export function classify(e) {
  const known = ERRORS[e?.name];
  if (known) return { status: known[0], body: { error: known[1], message: known[2], detail: e.name } };
  if (e?.name === "BadRequest") return { status: 400, body: { error: "input", message: e.message } };
  const msg = String(e?.message || "");
  if (/fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT|network/i.test(msg)) {
    return { status: 502, body: { error: "network", message: "Impossible de joindre le serveur Pronote." } };
  }
  return { status: 500, body: { error: "server", message: "Erreur inattendue : " + msg.slice(0, 160) } };
}

export function bad(message) { const e = new Error(message); e.name = "BadRequest"; return e; }

export function packAuth(info, deviceUUID) {
  return {
    url: info.url,
    username: info.username,
    token: info.token,
    kind: info.kind,
    navigatorIdentifier: info.navigatorIdentifier || null,
    deviceUUID,
  };
}

export function handle(fn) {
  return async function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");
    if (req.method !== "POST") return res.status(405).json({ error: "method", message: "POST uniquement" });
    if (!codeOk(req)) return res.status(401).json({ error: "code", message: "Code d'accès du serveur incorrect." });
    let body = req.body;
    if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = null; } }
    if (!body || typeof body !== "object") return res.status(400).json({ error: "input", message: "Requête invalide." });
    try {
      const out = await fn(body);
      return res.status(200).json(out);
    } catch (e) {
      const info = classify(e);
      console.error("[carnet]", e?.name || "Error");
      return res.status(info.status).json(info.body);
    }
  };
}
