// Permet à l'appli de savoir si le serveur existe et si un code d'accès est demandé.
import { codeOk } from "../lib/http.js";

export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({
    ok: true,
    app: "carnet",
    mock: process.env.CARNET_MOCK === "1",
    codeRequired: Boolean(process.env.CARNET_CODE),
    codeOk: codeOk(req),
  });
}
