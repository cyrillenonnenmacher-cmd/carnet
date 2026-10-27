// Première connexion : QR code Pronote + code à 4 chiffres.
// Renvoie le jeton (qui remplace le mot de passe) et toutes les données.
import { handle, getApi, bad, packAuth } from "../lib/http.js";
import { collect } from "../lib/collect.js";

export default handle(async (body) => {
  const { qr, pin, deviceUUID } = body;
  if (!qr || typeof qr !== "object" || typeof qr.jeton !== "string" || typeof qr.login !== "string" || typeof qr.url !== "string") {
    throw bad("Ce QR code n'est pas un QR code Pronote.");
  }
  if (!/^https?:\/\//.test(qr.url)) throw bad("Adresse Pronote invalide dans le QR code.");
  if (!/^\d{4}$/.test(String(pin || ""))) throw bad("Le code doit faire 4 chiffres.");
  if (typeof deviceUUID !== "string" || deviceUUID.length < 8 || deviceUUID.length > 80) throw bad("Identifiant d'appareil invalide.");

  const api = await getApi();
  const session = api.createSessionHandle();
  let info;
  try {
    info = await api.loginQrCode(session, { deviceUUID, pin: String(pin), qr: { jeton: qr.jeton, login: qr.login, url: qr.url } });
  } catch (e) {
    if (e?.name === "BadCredentialsError" || /decrypt|Invalid|Malformed/i.test(String(e?.message))) { const r = new Error("qr"); r.name = "QrRefused"; throw r; }
    throw e;
  }
  const auth = packAuth(info, deviceUUID);
  // à partir d'ici, on a un jeton : il doit toujours être renvoyé, même si la suite échoue
  let data = null;
  try { data = await collect(session, api); }
  catch (e) { data = { errors: [{ part: "tout", error: e?.name || "Error", message: String(e?.message || e).slice(0, 200) }] }; }
  return { auth, data };
});
