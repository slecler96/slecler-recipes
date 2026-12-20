{
/* ---------- Mémoire locale (facultative) ---------- */
const store = {
  get(k, def) { try { const v = localStorage.getItem("recettes." + k); return v ? JSON.parse(v) : def; } catch (e) { return def; } },
  set(k, v) { try { localStorage.setItem("recettes." + k, JSON.stringify(v)); } catch (e) {} }
};
let portions = store.get("portions", {});   // { idRecette: nbPersonnes } sur la page recette
let selection = store.get("selection", {}); // { idRecette: nbPersonnes } pour la liste de courses
let coches = store.get("coches", {});       // { nomIngredient: true } articles déjà pris

const app = document.getElementById("app");
const parId = Object.fromEntries(RECETTES.map(r => [r.id, r]));

/* ---------- Outils ---------- */
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const elide = mot => /^[aeiouyhâàéèêëîïôœû]/i.test(mot) ? "d’" + mot : "de " + mot;
const svg = {
  moins: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>',
  stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6z" fill="currentColor"/></svg>',
  prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h2v14H6zM20 5v14L9 12z" fill="currentColor"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 5h2v14h-2zM4 5v14l11-7z" fill="currentColor"/></svg>',
  voix: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'
};

function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("on");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove("on"), 2200);
}

/* ---------- Quantités ---------- */
const UNITES = {
  g: ["g", "g", "gramme", "grammes"],
  kg: ["kg", "kg", "kilo", "kilos"],
  ml: ["ml", "ml", "millilitre", "millilitres"],
  cac: ["c. à café", "c. à café", "cuillère à café", "cuillères à café"],
  cas: ["c. à soupe", "c. à soupe", "cuillère à soupe", "cuillères à soupe"],
  gousse: ["gousse", "gousses", "gousse", "gousses"],
  brin: ["brin", "brins", "brin", "brins"]
};

function arrondi(x, u) {
  const r = (v, pas) => Math.round(v / pas) * pas;
  if (u === "g" || u === "ml") return x < 5 ? Math.max(0.1, r(x, 0.1)) : x < 20 ? r(x, 1) : x < 200 ? r(x, 5) : r(x, 10);
  if (u === "kg") return Math.max(0.05, r(x, 0.05));
  return x < 10 ? Math.max(0.25, r(x, 0.25)) : r(x, 1);
}

const FRACTIONS = { 0.25: "¼", 0.5: "½", 0.75: "¾" };
function nombre(x, u, voix) {
  x = Math.round(x * 100) / 100;
  const entier = Math.floor(x), reste = Math.round((x - entier) * 100) / 100;
  if (!voix && !["g", "ml", "kg"].includes(u) && FRACTIONS[reste]) return (entier ? entier + " " : "") + FRACTIONS[reste];
  return x.toLocaleString("fr-FR", { maximumFractionDigits: 2 });
}

// Quantité + unité, ex. "1,2 kg", "2 gousses", "250 g"
function qte(x, u, voix) {
  if (u === "g" && x >= 1000) { x = x / 1000; u = "kg"; }
  if (u === "ml" && x >= 1000) { u = "l"; x = x / 1000; }
  x = arrondi(x, u);
  const n = nombre(x, u, voix);
  if (u === "l") return n + (voix ? (x >= 2 ? " litres" : " litre") : " l");
  if (!u) return n;
  const lib = UNITES[u] || [u, u, u, u];
  return n + " " + lib[(voix ? 2 : 0) + (x >= 2 ? 1 : 0)];
}

// Remplace {{2.1|kg}} par la quantité adaptée
const jetons = (txt, f, voix) => String(txt || "").replace(/\{\{([\d.]+)\|(\w+)\}\}/g, (_, v, u) => qte(parseFloat(v) * f, u, voix));

// Ligne d'ingrédient : { qt: "1,2 à 1,5 kg", reste: "de carottes" }
function ligne(ing, f, voix) {
  if (ing.q == null) return { qt: "", reste: ing.txt };
  const max = (ing.q2 ?? ing.q) * f;
  let qt = ing.q2 != null
    ? (ing.u ? nombre(arrondi(ing.q * f, ing.u), ing.u, voix) + " à " + qte(max, ing.u, voix) : nombre(arrondi(ing.q * f, ""), "", voix) + " à " + qte(max, "", voix))
    : qte(ing.q * f, ing.u, voix);
  let nom;
  if (ing.u) nom = elide(ing.p || ing.n);
  else nom = arrondi(max, "") >= 2 ? (ing.p || ing.n + "s") : ing.n;
  const d = ing.d ? " " + jetons(ing.d, f, voix) : "";
  return { qt, reste: nom + d };
}

/* Texte pour la synthèse vocale : abréviations développées */
function aLire(t) {
  return String(t)
    .replace(/\{\{([\d.]+)\|(\w+)\}\}/g, "$1 $2")
    .replace(/(\d)\s?°C/g, "$1 degrés")
    .replace(/c\. à café/g, "cuillère à café").replace(/c\. à soupe/g, "cuillère à soupe")
    .replace(/(\d)\s?min\b/g, "$1 minutes").replace(/(\d)\s?h\b/g, "$1 heure")
    .replace(/(\d)\s?kg\b/g, "$1 kilos").replace(/(\d)\s?g\b/g, "$1 grammes")
    .replace(/(\d)\s?ml\b/g, "$1 millilitres").replace(/(\d)\s?cm\b/g, "$1 centimètres")
    .replace(/air fryer/gi, "èr fraïeur")
    .replace(/…/g, "")
    .replace(/\s*\(\s*/g, ", ").replace(/\s*\)/g, ",")
    .replace(/,\s*,/g, ",").replace(/,\s*([.:;])/g, "$1").replace(/\s+,/g, ",").replace(/,$/, ".");
}

const nbPers = r => portions[r.id] || r.base;
const pers = n => n + (n > 1 ? " personnes" : " personne");

/* ---------- Navigation ---------- */
function route() {
  voix.stop();
  const h = decodeURIComponent(location.hash.slice(1));
  document.getElementById("nav-recettes").toggleAttribute("aria-current", false);
  document.getElementById("nav-courses").toggleAttribute("aria-current", false);
  if (h === "courses") { pageCourses(); document.getElementById("nav-courses").setAttribute("aria-current", "page"); }
  else if (parId[h]) pageRecette(parId[h]);
  else { pageListe(); document.getElementById("nav-recettes").setAttribute("aria-current", "page"); }
  majCompteur();
  window.scrollTo(0, 0);
}
addEventListener("hashchange", route);

function majCompteur() {
  const n = Object.keys(selection).filter(id => parId[id]).length;
  const b = document.getElementById("nb-sel");
  b.textContent = n;
  b.hidden = !n;
}

/* ---------- Page : liste des recettes ---------- */
let filtre = "";
function pageListe() {
  document.title = "Mes recettes";
  app.innerHTML = `
    <section class="hero-liste"><div class="wrap">
      <h1>Mes recettes</h1>
      <p>${RECETTES.length} recettes. Choisissez-en une pour adapter les quantités et l’écouter, ou ajoutez-les à la liste de courses.</p>
      <input class="recherche" id="recherche" type="search" placeholder="Chercher une recette ou un ingrédient" aria-label="Chercher une recette ou un ingrédient" value="${esc(filtre)}">
    </div></section>
    <div class="wrap"><div class="grille" id="grille"></div></div>`;
  const champ = document.getElementById("recherche");
  champ.addEventListener("input", () => { filtre = champ.value; dessinerGrille(); });
  dessinerGrille();
}

function dessinerGrille() {
  const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const q = norm(filtre.trim());
  const liste = RECETTES.filter(r => !q || norm([r.titre, r.sousTitre, ...r.groupes.flatMap(g => g.ingredients.map(i => i.n + " " + (i.txt || "")))].join(" ")).includes(q));
  const g = document.getElementById("grille");
  g.innerHTML = liste.length ? liste.map(r => `
    <a class="carte" href="#${esc(r.id)}" style="background:${esc(r.couleur)}">
      <button class="ajout" type="button" data-id="${esc(r.id)}" aria-pressed="${!!selection[r.id]}">${selection[r.id] ? "Dans la liste" : "+ Courses"}</button>
      <div><h2>${esc(r.titre)}</h2><div class="st">${esc(r.sousTitre)}</div></div>
      <div class="meta">Pour ${esc(r.base)} · préparation ${esc(r.prep)} · cuisson ${esc(r.cuisson)}</div>
    </a>`).join("") : `<p class="vide">Aucune recette ne correspond à « ${esc(filtre)} ».</p>`;
  g.querySelectorAll(".ajout").forEach(b => b.addEventListener("click", e => {
    e.preventDefault();
    const id = b.dataset.id;
    if (selection[id]) { delete selection[id]; toast("Retirée de la liste de courses"); }
    else { selection[id] = nbPers(parId[id]); toast("Ajoutée pour " + pers(selection[id])); }
    store.set("selection", selection);
    majCompteur();
    dessinerGrille();
  }));
}

/* ---------- Page : recette ---------- */
let ecranVerrou = null;

function pageRecette(r) {
  document.title = r.titre + " · Mes recettes";
  app.innerHTML = `
    <section class="hero-rec" id="hero" style="background:${esc(r.couleur)}"><div class="wrap">
      <a class="retour" href="#recettes">← Toutes les recettes</a>
      <h1>${esc(r.titre)}</h1>
      <div class="st">${esc(r.sousTitre)}</div>
      ${r.source ? `<div class="src">${esc(r.source)}</div>` : ""}
      <div class="hero-bas">
        <div class="portions" role="group" aria-label="Nombre de personnes">
          <button class="rond" type="button" id="moins" aria-label="Une personne de moins">${svg.moins}</button>
          <output id="nb" aria-live="polite"></output>
          <button class="rond" type="button" id="plus" aria-label="Une personne de plus">${svg.plus}</button>
        </div>
        <div class="temps"><div>Préparation<b>${esc(r.prep)}</b></div><div>Cuisson<b>${esc(r.cuisson)}</b></div></div>
        <div class="hero-actions">
          <button class="btn" type="button" id="courses"></button>
          <button class="btn" type="button" id="ecran" aria-pressed="false" title="Empêche l’écran de se mettre en veille">Écran allumé</button>
        </div>
      </div>
    </div></section>
    <div class="wrap corps">
      <section class="ingr"><h2>Ingrédients</h2><div class="ingr-box" id="ingr"></div></section>
      <section>
        <h2>Préparation</h2>
        <ol class="etapes" id="etapes"></ol>
        ${r.conseils?.length ? `<div class="conseils" id="conseils"><h2>Conseils</h2><ul></ul></div>` : ""}
      </section>
    </div>
    <div class="lecteur" aria-label="Lecture vocale"><div class="wrap">
      <button class="rond" type="button" id="v-prev" aria-label="Passage précédent">${svg.prev}</button>
      <button class="rond play" type="button" id="v-play" aria-label="Lire la recette">${svg.play}</button>
      <button class="rond" type="button" id="v-next" aria-label="Passage suivant">${svg.next}</button>
      <button class="rond" type="button" id="v-stop" aria-label="Arrêter la lecture">${svg.stop}</button>
      <div class="info" id="v-info"><b>Lecture vocale</b><span>Appuyez sur lecture pour écouter la recette</span></div>
      <div class="choix">
        <select id="v-quoi" aria-label="Que lire">
          <option value="tout">Toute la recette</option>
          <option value="ingr">Les ingrédients</option>
          <option value="etapes">Les étapes</option>
        </select>
        <select id="v-mode" aria-label="Enchaînement">
          <option value="suite">Lire d’une traite</option>
          <option value="pas">Une étape à la fois</option>
        </select>
        <select id="v-vitesse" aria-label="Vitesse de lecture">
          <option value="0.8">Lent</option>
          <option value="1">Normal</option>
          <option value="1.2">Rapide</option>
        </select>
        <select id="v-voix" aria-label="Voix" hidden></select>
      </div>
    </div></div>`;

  const nbEl = document.getElementById("nb");
  const dessiner = () => {
    const n = nbPers(r), f = n / r.base;
    nbEl.textContent = pers(n);
    document.getElementById("moins").disabled = n <= 1;
    document.getElementById("ingr").innerHTML = r.groupes.map((g, gi) => `
      ${g.titre ? `<h3 data-seg="g${gi}">${esc(g.titre)}</h3>` : ""}
      <ul>${g.ingredients.map((ing, ii) => { const l = ligne(ing, f); return `<li data-seg="i${gi}-${ii}">${l.qt ? `<span><span class="qt">${esc(l.qt)}</span> ${esc(l.reste)}</span>` : `<span>${esc(l.reste)}</span>`}</li>`; }).join("")}</ul>`).join("");
    document.getElementById("etapes").innerHTML = r.etapes.map((e, i) => `
      <li data-seg="e${i}"><span class="num">${i + 1}</span><p>${esc(jetons(e, f))}</p>
      <button class="rond" type="button" data-lire="${i}" aria-label="Lire l’étape ${i + 1}">${svg.voix}</button></li>`).join("");
    const c = document.querySelector("#conseils ul");
    if (c) c.innerHTML = r.conseils.map(t => `<li>${esc(jetons(t, f))}</li>`).join("");
    document.querySelectorAll("[data-lire]").forEach(b => b.addEventListener("click", () => voix.lireEtape(+b.dataset.lire)));
    const bc = document.getElementById("courses");
    const dedans = selection[r.id];
    bc.textContent = !dedans ? "+ Liste de courses" : dedans === n ? "✓ Dans la liste de courses" : `Liste de courses : passer à ${n}`;
    bc.setAttribute("aria-pressed", dedans === n);
    voix.preparer(r);
  };
  const changer = d => {
    portions[r.id] = Math.max(1, Math.min(50, nbPers(r) + d));
    store.set("portions", portions);
    dessiner();
  };
  document.getElementById("moins").addEventListener("click", () => changer(-1));
  document.getElementById("plus").addEventListener("click", () => changer(1));
  document.getElementById("courses").addEventListener("click", () => {
    const n = nbPers(r);
    if (selection[r.id] === n) { delete selection[r.id]; toast("Retirée de la liste de courses"); }
    else { selection[r.id] = n; toast("Dans la liste de courses pour " + pers(n)); }
    store.set("selection", selection);
    majCompteur();
    dessiner();
  });

  const be = document.getElementById("ecran");
  be.addEventListener("click", async () => {
    if (ecranVerrou) { ecranVerrou.release(); ecranVerrou = null; be.setAttribute("aria-pressed", "false"); return; }
    try {
      ecranVerrou = await navigator.wakeLock.request("screen");
      ecranVerrou.addEventListener("release", () => { ecranVerrou = null; be.setAttribute("aria-pressed", "false"); });
      be.setAttribute("aria-pressed", "true");
      toast("L’écran restera allumé");
    } catch (e) { toast("Ce navigateur ne permet pas de garder l’écran allumé"); }
  });

  voix.brancher();
  dessiner();
}

/* ---------- Lecture vocale ---------- */
const voix = (() => {
  const synth = window.speechSynthesis;
  let recette = null, segs = [], i = 0, enCours = false, gen = 0;
  let reglages = store.get("voix", { vitesse: "1", mode: "suite", nom: "" });
  const $ = id => document.getElementById(id);

  function voixFr() {
    if (!synth) return [];
    return synth.getVoices().filter(v => /^fr/i.test(v.lang));
  }

  function remplirVoix() {
    const sel = $("v-voix");
    if (!sel) return;
    const vs = voixFr();
    sel.hidden = vs.length < 2;
    sel.innerHTML = vs.map(v => `<option value="${esc(v.name)}">${esc(v.name.replace(/Microsoft |Google /, ""))}</option>`).join("");
    if (vs.some(v => v.name === reglages.nom)) sel.value = reglages.nom;
  }
  if (synth) synth.addEventListener?.("voiceschanged", remplirVoix);

  function preparer(r) {
    const gardeIndex = recette === r;
    recette = r;
    const n = nbPers(r), f = n / r.base;
    const quoi = $("v-quoi")?.value || "tout";
    segs = [];
    if (quoi === "tout") segs.push({ el: "#hero", titre: "Présentation", txt: `${r.titre}, ${r.sousTitre}. Pour ${pers(n)}. Préparation ${r.prep}, cuisson ${r.cuisson}.` });
    if (quoi !== "etapes") {
      segs.push({ el: "#ingr", titre: "Ingrédients", txt: "Ingrédients." });
      r.groupes.forEach((g, gi) => {
        if (g.titre) segs.push({ el: `[data-seg="g${gi}"]`, titre: "Ingrédients", txt: g.titre + " :" });
        g.ingredients.forEach((ing, ii) => {
          const l = ligne(ing, f, true);
          segs.push({ el: `[data-seg="i${gi}-${ii}"]`, titre: "Ingrédients", txt: (l.qt ? l.qt + " " : "") + l.reste + "." });
        });
      });
    }
    if (quoi !== "ingr") {
      if (quoi === "tout") segs.push({ el: null, titre: "Préparation", txt: "Préparation." });
      r.etapes.forEach((e, k) => segs.push({ el: `[data-seg="e${k}"]`, titre: `Étape ${k + 1} sur ${r.etapes.length}`, txt: `Étape ${k + 1}. ${jetons(e, f, true)}`, etape: k }));
    }
    if (!gardeIndex || i >= segs.length) i = 0;
  }

  function surligner() {
    document.querySelectorAll(".lu").forEach(e => e.classList.remove("lu"));
    const s = segs[i];
    const info = $("v-info");
    if (info) info.innerHTML = `<b>${esc(enCours ? s?.titre || "Lecture vocale" : "Lecture vocale")}</b><span>${esc(enCours && s ? s.txt : "Appuyez sur lecture pour écouter la recette")}</span>`;
    const play = $("v-play");
    if (play) { play.innerHTML = enCours ? svg.pause : svg.play; play.setAttribute("aria-label", enCours ? "Mettre en pause" : "Lire la recette"); }
    if (!enCours || !s?.el) return;
    const el = document.querySelector(s.el);
    if (el) {
      el.classList.add("lu");
      const b = el.getBoundingClientRect();
      if (b.top < 70 || b.bottom > innerHeight - 110) el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    }
  }

  function dire(k) {
    if (!synth) { toast("La lecture vocale n’est pas disponible dans ce navigateur"); return; }
    const g = ++gen;
    synth.cancel();
    i = Math.max(0, Math.min(k, segs.length - 1));
    enCours = true;
    surligner();
    const u = new SpeechSynthesisUtterance(aLire(segs[i].txt));
    u.lang = "fr-FR";
    u.rate = parseFloat(reglages.vitesse) || 1;
    const v = voixFr().find(v => v.name === reglages.nom) || voixFr()[0];
    if (v) u.voice = v;
    u.onend = () => {
      if (g !== gen) return;
      const fini = segs[i];
      if (i >= segs.length - 1) { enCours = false; i = 0; surligner(); return; }
      if (reglages.mode === "pas" && fini.etape != null) { enCours = false; i = i + 1; surligner(); majInfoPause(); return; }
      dire(i + 1);
    };
    u.onerror = e => { if (g === gen && e.error !== "interrupted" && e.error !== "canceled") { enCours = false; surligner(); toast("Lecture interrompue"); } };
    setTimeout(() => { if (g === gen) synth.speak(u); }, 60);
  }

  function majInfoPause() {
    const info = $("v-info");
    if (info && segs[i]) info.innerHTML = `<b>En attente</b><span>Appuyez sur lecture pour : ${esc(segs[i].titre)}</span>`;
  }

  function stop() { gen++; enCours = false; if (synth) synth.cancel(); if ($("v-play")) surligner(); }

  function brancher() {
    $("v-vitesse").value = reglages.vitesse;
    $("v-mode").value = reglages.mode;
    remplirVoix();
    const sauver = () => store.set("voix", reglages);
    $("v-vitesse").addEventListener("change", e => { reglages.vitesse = e.target.value; sauver(); if (enCours) dire(i); });
    $("v-mode").addEventListener("change", e => { reglages.mode = e.target.value; sauver(); });
    $("v-voix").addEventListener("change", e => { reglages.nom = e.target.value; sauver(); if (enCours) dire(i); });
    $("v-quoi").addEventListener("change", () => { stop(); recette = null; preparer(parId[location.hash.slice(1)]); });
    $("v-play").addEventListener("click", () => enCours ? stop() : dire(i));
    $("v-stop").addEventListener("click", () => { stop(); i = 0; surligner(); });
    $("v-next").addEventListener("click", () => dire(Math.min(i + 1, segs.length - 1)));
    $("v-prev").addEventListener("click", () => dire(Math.max(i - 1, 0)));
  }

  function lireEtape(k) {
    $("v-quoi").value = "tout";
    preparer(recette);
    const idx = segs.findIndex(s => s.etape === k);
    if (idx >= 0) dire(idx);
  }

  // Raccourcis : espace = lecture/pause, flèches = passage précédent/suivant
  addEventListener("keydown", e => {
    if (!$("v-play") || /INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target.tagName)) return;
    if (e.key === " ") { e.preventDefault(); $("v-play").click(); }
    else if (e.key === "ArrowRight") $("v-next").click();
    else if (e.key === "ArrowLeft") $("v-prev").click();
  });

  return { preparer, brancher, stop, lireEtape };
})();

/* ---------- Page : liste de courses ---------- */
let persCourses = store.get("persCourses", {});

function calculerCourses() {
  const m = new Map();
  for (const [id, n] of Object.entries(selection)) {
    const r = parId[id];
    if (!r) continue;
    const f = n / r.base;
    for (const g of r.groupes) for (const ing of g.ingredients) {
      if (ing.achat === false) continue;
      const cle = ing.n.toLowerCase();
      if (!m.has(cle)) m.set(cle, { n: ing.n, p: ing.p, rayon: ing.placard ? "Placard" : (ing.rayon || "Épicerie"), unites: {}, libre: false, recettes: new Set() });
      const e = m.get(cle);
      e.recettes.add(r.titre);
      if (ing.placard) e.rayon = "Placard";
      else if (e.rayon === "Placard" && ing.rayon) e.rayon = ing.rayon;
      if (ing.q == null) { e.libre = true; continue; }
      const u = ing.u || "";
      const t = e.unites[u] || (e.unites[u] = [0, 0]);
      t[0] += ing.q * f;
      t[1] += (ing.q2 ?? ing.q) * f;
    }
  }
  const rayons = RAYONS.map(nom => ({ nom, items: [] }));
  for (const e of m.values()) {
    const parts = Object.entries(e.unites).map(([u, [a, b]]) => {
      if (Math.abs(a - b) < 1e-9) return qte(a, u);
      return (u ? nombre(arrondi(a, u), u) : nombre(arrondi(a, ""), "")) + " à " + qte(b, u);
    });
    let q = parts.join(" + ");
    if (e.libre) q = q ? q + " (+ un peu)" : "";
    const nom = cap(Object.keys(e.unites).length && (e.p) ? e.p : e.n);
    const r = rayons.find(x => x.nom === e.rayon) || rayons[3];
    r.items.push({ cle: e.n.toLowerCase(), nom, q, recettes: [...e.recettes] });
  }
  rayons.forEach(r => r.items.sort((a, b) => a.nom.localeCompare(b.nom, "fr")));
  return rayons.filter(r => r.items.length);
}

function texteCourses(rayons) {
  const lignes = ["Liste de courses", ""];
  for (const [id, n] of Object.entries(selection)) if (parId[id]) lignes.push(`• ${parId[id].titre} (${pers(n)})`);
  for (const r of rayons) {
    lignes.push("", r.nom.toUpperCase());
    for (const it of r.items) lignes.push(`${coches[it.cle] ? "☑" : "☐"} ${it.nom}${it.q ? " : " + it.q : ""}`);
  }
  return lignes.join("\n");
}

function pageCourses() {
  document.title = "Liste de courses · Mes recettes";
  app.innerHTML = `
    <section class="hero-courses"><div class="wrap">
      <h1>Liste de courses</h1>
      <p>Cochez les recettes prévues et réglez le nombre de personnes pour chacune : la liste se calcule toute seule, rangée par rayon.</p>
    </div></section>
    <div class="wrap courses">
      <section><h2>Recettes prévues</h2><ul class="sel" id="sel"></ul></section>
      <section>
        <h2>À acheter</h2>
        <div class="outils" id="outils">
          <button class="btn plein" type="button" id="copier">Copier la liste</button>
          <button class="btn" type="button" id="decocher">Décocher les articles</button>
          <button class="btn" type="button" id="vider">Vider la sélection</button>
        </div>
        <div id="liste"></div>
      </section>
    </div>`;

  const dessiner = () => {
    document.getElementById("sel").innerHTML = RECETTES.map(r => {
      const on = !!selection[r.id];
      const n = selection[r.id] || persCourses[r.id] || nbPers(r);
      return `<li>
        <label><input type="checkbox" id="sel-${esc(r.id)}" data-id="${esc(r.id)}" ${on ? "checked" : ""}><span class="pastille" style="background:${esc(r.couleur)}"></span>${esc(r.titre)}</label>
        <div class="mini" role="group" aria-label="Personnes pour ${esc(r.titre)}">
          <button class="rond" type="button" data-id="${esc(r.id)}" data-d="-1" aria-label="Une personne de moins" ${n <= 1 ? "disabled" : ""}>${svg.moins}</button>
          <output>${pers(n)}</output>
          <button class="rond" type="button" data-id="${esc(r.id)}" data-d="1" aria-label="Une personne de plus">${svg.plus}</button>
        </div></li>`;
    }).join("");

    const rayons = calculerCourses();
    document.getElementById("outils").hidden = !rayons.length;
    document.getElementById("liste").innerHTML = rayons.length ? rayons.map(r => `
      <div class="rayon"><h3>${esc(r.nom === "Placard" ? "À vérifier dans le placard" : r.nom)}</h3>
      <ul class="liste">${r.items.map(it => `<li><label><input type="checkbox" data-cle="${esc(it.cle)}" ${coches[it.cle] ? "checked" : ""}><span><span class="nom">${esc(it.nom)}</span>${it.q ? `<span class="q">${esc(it.q)}</span>` : ""}<span class="pour">${esc(it.recettes.join(", "))}</span></span></label></li>`).join("")}</ul></div>`).join("")
      : `<p class="note">Aucune recette sélectionnée. Cochez une recette à gauche, ou utilisez le bouton « Liste de courses » sur une recette.</p>`;
    if (rayons.length) document.getElementById("liste").insertAdjacentHTML("beforeend", `<p class="note">L’eau n’apparaît pas dans la liste.</p>`);

    document.querySelectorAll("#sel input").forEach(c => c.addEventListener("change", () => {
      const id = c.dataset.id;
      if (c.checked) selection[id] = persCourses[id] || nbPers(parId[id]); else delete selection[id];
      store.set("selection", selection); majCompteur(); dessiner();
    }));
    document.querySelectorAll("#sel [data-d]").forEach(b => b.addEventListener("click", () => {
      const id = b.dataset.id, r = parId[id];
      const n = Math.max(1, Math.min(50, (selection[id] || persCourses[id] || nbPers(r)) + +b.dataset.d));
      persCourses[id] = n; store.set("persCourses", persCourses);
      selection[id] = n; store.set("selection", selection);
      majCompteur(); dessiner();
    }));
    document.querySelectorAll("#liste input").forEach(c => c.addEventListener("change", () => {
      if (c.checked) coches[c.dataset.cle] = true; else delete coches[c.dataset.cle];
      store.set("coches", coches);
    }));
  };

  document.getElementById("copier").addEventListener("click", async () => {
    const txt = texteCourses(calculerCourses());
    try { await navigator.clipboard.writeText(txt); toast("Liste copiée"); }
    catch (e) {
      const ta = document.createElement("textarea");
      ta.value = txt; document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand("copy"); } catch (e2) {}
      ta.remove();
      toast(ok ? "Liste copiée" : "Copie impossible dans ce navigateur");
    }
  });
  document.getElementById("decocher").addEventListener("click", () => { coches = {}; store.set("coches", coches); dessiner(); });
  document.getElementById("vider").addEventListener("click", () => { selection = {}; store.set("selection", selection); majCompteur(); dessiner(); toast("Sélection vidée"); });

  dessiner();
}

route();
}
