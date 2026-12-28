import fs from "node:fs";
import path from "node:path";

const dir = "content/apres-le-generique";
const LIMIT = 12;

const items = fs
  .readdirSync(dir)
  .filter((f) => f.endsWith(".md") && f !== "index.md")
  .map((f) => {
    const raw = fs.readFileSync(path.join(dir, f), "utf8");
    const fm = (raw.match(/^---\r?\n([\s\S]*?)\r?\n---/) || [, ""])[1];
    const get = (k) =>
      (fm.match(new RegExp("^" + k + ":\\s*(.+)$", "m")) || [, ""])[1]
        .trim()
        .replace(/^['"]|['"]$/g, "");
    if (get("draft") === "true") return null;
    const slug = f.replace(/\.md$/, "");
    return {
      slug,
      title: get("title") || slug,
      date: get("date") || "1970-01-01",
      lang: (get("lang") || "fr").toUpperCase(),
      gen: get("au_generique"),
      lum: get("lumiere_rallumee"),
    };
  })
  .filter(Boolean)
  .sort((a, b) => b.date.localeCompare(a.date));

const fmtHome = (d) =>
  "- [[apres-le-generique/" + d.slug + "|" + d.title + "]] — `" + d.lang + "`" + (d.gen ? " · Au générique : " + d.gen : "") + (d.lum ? " · Lumière rallumée : " + d.lum : "");
const fmtArch = (d) =>
  "- [[apres-le-generique/" + d.slug + "|" + d.title + "]] — `" + d.lang + "` · " + d.date;

const recent = items.slice(0, LIMIT);

fs.writeFileSync(
  "content/index.md",
  [
    "---",
    "title: A posteriori",
    "date: 2026-12-27",
    "description: A posteriori — lucides après coup.",
    "---",
    "",
    "Lucides après coup.",
    "",
    "Des enquêtes sur ces histoires où le plus intéressant commence quand tout le monde est passé à autre chose.",
    "",
    "## Dernière séance",
    "",
    ...recent.map(fmtHome),
    "",
    "---",
    "",
    "[[archives|Voir toutes les archives →]] · [[dans-la-salle-vide|Dans la salle vide]]",
    "",
  ].join("\n"),
  "utf8"
);

fs.writeFileSync(
  path.join(dir, "index.md"),
  [
    "---",
    "title: Après le générique",
    "date: 2026-12-27",
    "---",
    "",
    ...recent.map(fmtHome),
    "",
  ].join("\n"),
  "utf8"
);

fs.writeFileSync(
  "content/archives.md",
  [
    "---",
    "title: Archives",
    "date: 2026-12-27",
    "description: Les dossiers une fois la lumière rallumée.",
    "---",
    "",
    "Les dossiers une fois la lumière rallumée. Au-delà de 12 dossiers récents sur la page d’accueil, les suites rejoignent cet index.",
    "",
    "**Langue :** [Tout](/aposteriori/archives) · [FR](/aposteriori/tags/lang/fr) · [EN](/aposteriori/tags/lang/en) · [RU](/aposteriori/tags/lang/ru) · [ES](/aposteriori/tags/lang/es)",
    "**Statut :** [Affaire close](/aposteriori/tags/statut/close) · [Suite en cours](/aposteriori/tags/statut/en-cours) · [Promesse vérifiée](/aposteriori/tags/statut/verifiee)",
    "",
    "## Index complet",
    "",
    ...items.map(fmtArch),
    "",
  ].join("\n"),
  "utf8"
);

console.log("Synced " + items.length + " dossier(s), " + recent.length + " on home.");
