// Actualisation : reconnexion avec le jeton enregistré sur le téléphone.
// Pronote renvoie un NOUVEAU jeton à chaque connexion : l'appli doit le garder
// et oublier l'ancien. Une seule connexion par actualisation.
import { handle, getApi, bad, packAuth } from "../lib/http.js";
import { collect } from "../lib/collect.js";

export default handle(async (body) => {
  const { auth, actions } = body;
  if (!auth || typeof auth !== "object") throw bad("Pas de jeton : connecte-toi d'abord.");
  for (const k of ["url", "username", "token", "deviceUUID"]) {
    if (typeof auth[k] !== "string" || !auth[k]) throw bad("Jeton incomplet : reconnecte-toi avec un QR code.");
  }
  const api = await getApi();
  const session = api.createSessionHandle();
  const info = await api.loginToken(session, {
    url: auth.url,
    kind: auth.kind ?? 6,
    username: auth.username,
    token: auth.token,
    deviceUUID: auth.deviceUUID,
    navigatorIdentifier: auth.navigatorIdentifier || undefined,
  });
  const next = packAuth(info, auth.deviceUUID);
  let data = null;
  try { data = await collect(session, api, { actions: Array.isArray(actions) ? actions : [] }); }
  catch (e) { data = { errors: [{ part: "tout", error: e?.name || "Error", message: String(e?.message || e).slice(0, 200) }] }; }
  return { auth: next, data };
});
