import fs from "node:fs";
import path from "node:path";
const dir = "content/apres-le-generique";
const fdir = "content/filtres";
const LIMIT = 12;
fs.mkdirSync(fdir, { recursive: true });
const items = fs.readdirSync(dir).filter((f) => f.endsWith(".md") && f !== "index.md").map((f) => {
  const raw = fs.readFileSync(path.join(dir, f), "utf8");
  const fm = (raw.match(/^---\r?\n([\s\S]*?)\r?\n---/) || [,""])[1];
  const get = (k) => (fm.match(new RegExp("^" + k + ":\s*(.+)$", "m")) || [,""])[1].trim().replace(/^['"]|['"]$/g, "");
  if (get("draft") === "true") return null;
  const slug = f.replace(/\.md$/, "");
  const tags = [...fm.matchAll(/^\s*-\s*(.+)$/gm)].map((m) => m[1].trim());
  return { slug, title: get("title") || slug, date: get("date") || "1970-01-01", lang: (get("lang") || "fr").toLowerCase(), gen: get("au_generique"), lum: get("lumiere_rallumee"), tags };
}).filter(Boolean).sort((a, b) => b.date.localeCompare(a.date));
const fmtHome = (d) => "- [[apres-le-generique/" + d.slug + "|" + d.title + "]] - `" + d.lang.toUpperCase() + "`" + (d.gen ? " · Au générique : " + d.gen : "") + (d.lum ? " · Lumière rallumée : " + d.lum : "");
const fmtArch = (d) => "- [[apres-le-generique/" + d.slug + "|" + d.title + "]] - `" + d.lang.toUpperCase() + "` · " + d.date;
const bar = ["**Langue :** [[archives|Tout]] · [[filtres/fr|FR]] · [[filtres/en|EN]] · [[filtres/ru|RU]] · [[filtres/es|ES]]","**Statut :** [[filtres/close|Affaire close]] · [[filtres/en-cours|Suite en cours]] · [[filtres/verifiee|Promesse vérifiée]]"];
const recent = items.slice(0, LIMIT);
fs.writeFileSync("content/index.md", ["---","title: A posteriori","date: 2026-12-28","description: A posteriori - lucides après coup.","---","","Lucides après coup.","","Des enquêtes sur ces histoires où le plus intéressant commence quand tout le monde est passé à autre chose.","","## Dernière séance","",...bar,"",...recent.map(fmtHome),"","---","","[[archives|Voir toutes les archives →]] · [[dans-la-salle-vide|Dans la salle vide]]",""].join("\n"), "utf8");
fs.writeFileSync(path.join(dir, "index.md"), ["---","title: Après le générique","date: 2026-12-28","---","",...recent.map(fmtHome),""].join("\n"), "utf8");
fs.writeFileSync("content/archives.md", ["---","title: Archives","date: 2026-12-28","description: Les dossiers une fois la lumière rallumée.","---","","Les dossiers une fois la lumière rallumée. Au-delà de 12 dossiers récents sur la page d’accueil, les suites rejoignent cet index.","",...bar,"","## Index complet","",...items.map(fmtArch),""].join("\n"), "utf8");
const groups = [["fr","Dossiers - FR",(d)=>d.lang==="fr"],["en","Dossiers - EN",(d)=>d.lang==="en"],["ru","Dossiers - RU",(d)=>d.lang==="ru"],["es","Dossiers - ES",(d)=>d.lang==="es"],["close","Affaire close",(d)=>d.tags.includes("statut/close")],["en-cours","Suite en cours",(d)=>d.tags.includes("statut/en-cours")],["verifiee","Promesse vérifiée",(d)=>d.tags.includes("statut/verifiee")]];
for (const [slug, title, fn] of groups) { const list = items.filter(fn); fs.writeFileSync(path.join(fdir, slug + ".md"), ["---","title: " + title,"date: 2026-12-28","---","",...bar,"",...(list.length ? list.map(fmtArch) : ["Aucun dossier pour ce filtre."]),""].join("\n"), "utf8"); }
console.log("OK " + items.length);