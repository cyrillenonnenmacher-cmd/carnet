// Fabrique lib/pawnote-2026.mjs : la Pawnote officielle 1.6.2, avec les 4 corrections
// nécessaires pour Pronote 2026. Elles sont recopiées (relues, pas exécutées) de
// Pawnote-LTS 1.6.4 (github.com/BlocksHub/Pawnote-LTS, GPL-3.0), le correctif
// utilisé par d'autres clients Pronote.
//
//   node dev/patch-pawnote.mjs
//
// Chaque remplacement doit trouver son texte exactement une fois, sinon le script
// s'arrête : si Pawnote change, on le voit tout de suite.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "node_modules/pawnote/dist/index.mjs");
const dst = path.join(root, "lib/pawnote-2026.mjs");
let code = fs.readFileSync(src, "utf8");

const PATCHES = [
  {
    name: "1. page de démarrage : Pronote 2026.2 écrit « Start (…);} catch » au lieu de « Start(…)}catch »",
    from: 's="Start(",t=")}catch",i=e.substring(e.indexOf(s)+s.length,e.indexOf(t))',
    to: 's="Start(",t=")}catch",i=e.substring(e.indexOf(s)+s.length,e.search(/\\);?\\}catch/))',
  },
  {
    name: "2a. identification : envoyer le jeton dans loginTokenSAV",
    from: 'uuidAppliMobile:s.deviceUUID,loginTokenSAV:""',
    to: 'uuidAppliMobile:s.deviceUUID,loginTokenSAV:s.loginTokenSAV??""',
  },
  {
    name: "2b. reconnexion par jeton : fournir ce jeton à l'identification",
    from: "const r=await he(e,{username:s.username,deviceUUID:s.deviceUUID,requestFirstMobileAuthentication:!1,reuseMobileAuthentication:!0",
    to: "const r=await he(e,{username:s.username,deviceUUID:s.deviceUUID,loginTokenSAV:s.token,requestFirstMobileAuthentication:!1,reuseMobileAuthentication:!0",
  },
  {
    name: "3. clé : identifiant en minuscules, encodé en UTF-8",
    from: "return n.util.createBuffer(s+i)},Ne=",
    to: "return new n.util.ByteStringBuffer(n.util.encodeUtf8(s.toLowerCase()+i))},Ne=",
  },
  {
    name: "4. défi de connexion : le défi reçu est rechiffré tel quel",
    from: 'try{const e=n.util.decodeUtf8(se.decrypt(s.challenge,t,i)),a=new Array(e.length);for(let s=0;s<e.length;s+=1)s%2==0&&a.push(e.charAt(s));const r=n.util.encodeUtf8(a.join(""));return se.encrypt(r,t,i)}catch{throw new c}',
    to: "try{return se.encrypt(n.util.encodeUtf8(s.challenge),t,i)}catch{throw new c}",
  },
];

for (const p of PATCHES) {
  const n = code.split(p.from).length - 1;
  if (n !== 1) { console.error(`✗ ${p.name} : texte trouvé ${n} fois (attendu 1)`); process.exit(1); }
  code = code.replace(p.from, p.to);
  console.log("✓ " + p.name);
}
fs.writeFileSync(dst, "// GÉNÉRÉ par dev/patch-pawnote.mjs à partir de pawnote 1.6.2 (GPL-3.0-or-later). Ne pas modifier à la main.\n" + code);
console.log("→ " + path.relative(root, dst));
