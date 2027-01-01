import { klaarVoor } from "./schijf.js";
import { TRAININGEN, GROET } from "./start.js";
import { maakDieren } from "./dieren.js";
import { maakInst } from "./inst.js";
import { maakDiep } from "./diep.js";
import { maakGlas } from "./glas.js";
import { maakGang } from "./gang.js";

let maakBos = null;
try { ({ maakSleutel: maakBos } = await import("./sleutel.js")); } catch (e) { console.warn("bos", e); } // zonder WebGL blijft het stille beeld staan

const $ = s => document.querySelector(s);
const vinger = matchMedia("(hover: none)").matches; // telefoon of tablet: er is geen aanwijzen
const rustig = matchMedia("(prefers-reduced-motion:reduce)").matches;
const main = $("main"), ik = $("#ikke"), start = $("#start"), raam = $("#raam"), wortel = document.documentElement;

/* ---------- inhoud ---------- */
const AVATAR = { uil: ["Uil", "#aecbff", "#13294f"], otter: ["Otter", "#6ff0e6", "#0f6e7a"], maker: ["Maker", "#ff9ccd", "#c12f78"], skater: ["Surfer", "#d3b8ff", "#6b3fa0"] };
const MOMENT = ["ochtend", "middag", "avond", "nacht"];
const THEMAS = [
  ["rekenen", [
    ["rekenmuur", "de rekenmuur", "Rekenen onderweg: geld, tijd, afstand."],
    ["tafels", "tafelreis", "Tafels die vanzelf gaan."]]],
  ["taal", [
    ["spelling-een-of-twee", "één of twee", "Eén bal, twee ballen: één of twee letters."],
    ["werkwoorden", "werkwoorden", "d of t: je verhaal klopt."],
    ["zinnen", "zinnen", "Zinnen bouwen voor spannende verhalen."]]],
  ["de wereld", [
    ["topo", "alle landen", "Jouw kompas. Ontdek de landen in alle werelddelen."]]],
];
/* namen zijn labels, geen zinnen: zonder hoofdletter. Eigennamen (Europa, Azië) en hele zinnen houden hem */
/* boven de naam van de training staat klein het thema; "Landen van" valt daardoor weg */
const themaVan = T => (THEMAS.find(([, l]) => l.some(([id]) => id === T.id)) || ["de wereld"])[0];
const zonderHoofd = t => t.replace(/^Eén/, "één").replace(/^./, c => c.toLowerCase());
const naamVan = T => T.titel === "Landen van de wereld" ? "alle landen" : /^Landen van /.test(T.titel) ? T.titel.slice(11) : zonderHoofd(T.titel);

/* iconen met een filmpje (icoon.py): zoveel beelden, zes naast elkaar. Een icoon zonder filmpje veert op */
const FILM = { rekenmuur: 33, tafels: 33, "spelling-een-of-twee": 33, werkwoorden: 44, zinnen: 32, topo: 33 };

/* een tekst in losse letters (--n is het nummer). De hele tekst staat er apart bij voor de voorleesstem */
const letters = t => {
  let n = 0;
  const woord = w => `<span class="woord">${[...w].map(c => `<span class="l" style="--n:${n++}">${c}</span>`).join("")}</span>`;
  return `<span aria-hidden="true">${t.split(" ").map(woord).join(" ")}</span>`;
};
const oefening = ([id, naam, zin]) => `<button class="keus" data-id="${id}" data-naam="${naam}" data-vrij aria-label="${naam}. ${zin}"><span class="icoon"><img src="beeld/icoon-${id}.webp" alt="">${FILM[id] ? `<span class="film" data-n="${FILM[id]}" data-beeld="beeld/icoon-${id}-leeft.webp" style="background-size:600% ${Math.ceil(FILM[id] / 6) * 100}%"></span>` : ""}</span><span><b class="w">${letters(naam)}</b><small>${zin}</small></span></button>`;
$("#tuinnaam").innerHTML = letters("mijn tuin");
$("#gebieden").innerHTML = THEMAS.map(([naam, lijst], i) => `<div class="gebied${lijst.length === 1 ? " enkel" : ""}"><button class="kop" aria-expanded="false" aria-controls="k${i}" data-vrij aria-label="${naam}"><span class="w" data-t="${naam}">${letters(naam)}</span><svg class="teken" viewBox="0 0 21 21"><path d="M10.5 3v15M3 10.5h15"/></svg></button><div class="klap" id="k${i}">${lijst.map(oefening).join("")}</div></div>`).join("");
const themas = [...document.querySelectorAll(".gebied")], tuin = $("#naam");

/* ---------- het bos ---------- */
const vast = MOMENT.find(m => location.hash.includes(m)); // #ochtend, #middag, #avond of #nacht zet het moment vast
let klaarVoorGlas = false; // pas als de stand S er is
/* van een knop naar de echte oefening, en terug */
const gang = maakGang({ main, rustig,
  wie: () => S.wie,
  opHeen: () => { if (bos) bos.stop(); }, // achter de oefening staat het bos stil
  opTerug: () => { if (bos) bos.start(); S.stap = stapVan(TRAININGEN[S.wat]); toon(); },
  naarHome: knop => {
    if (!gekozen || !knop.closest("#diep,.gebied")) return null; // het blok en mijn tuin staan al op Home
    beurt++; diep.leeg(); const g = gekozen; stand(false); g.classList.remove("aan", "klaar"); if (enkel(g)) diep.enkel.weg(); wis(); gekozen = null; main.classList.remove("bezig");
    return { knop: $("#blok"), glas: main.classList.contains("vloeibaar") };
  } });
/* het blok is glas in het bos zelf; zonder WebGL blijft het gewone vlak van home.css staan */
const glas = maakGlas({ doos: $("#doos"), blok: $("#blok"), laag: start, rustig, kleuren: () => AVATAR[S.wie].slice(1), uit: () => gang.glas });
const bos = maakBos && maakBos($("#bos"), { kleur: true, glas: (...a) => klaarVoorGlas && glas(...a), ...(vast && { moment: vast }) });
if (bos) { main.classList.add("vloeibaar"); bos.start(); }
window.__bos = bos; // voor de toets
const horizon = () => { $("#bos").__laag = innerWidth > $("#toneel").clientHeight ? -.05 : -.045; }; // de bosgrond ligt achter de thema's

/* ---------- stand ----------
   Alles wat het scherm bepaalt. In de app komt het van het toestel: de avatar uit het profiel, moment en dag van de klok, training en stap uit PL.watPast, open uit een ronde die nog klaarstaat.
   nr telt de bezoeken: elk bezoek een andere begroeting en een andere zin, net als in de app. */
const dagVan = d => {
  const feest = { "12-5": "sinterklaas", "12-24": "kerst", "12-25": "kerst", "12-26": "kerst", "12-31": "oudjaar", "1-1": "nieuwjaar" };
  return feest[`${d.getMonth() + 1}-${d.getDate()}`] || ["winter", "lente", "zomer", "herfst"][Math.floor(((d.getMonth() + 10) % 12 + 3) / 3) % 4];
};
let nr = 0;
try { nr = (+localStorage.getItem("philearn-sandbox678-start-nr") || 0) + 1; localStorage.setItem("philearn-sandbox678-start-nr", nr); } catch (e) { /* dan elke keer het eerste bezoek */ }
const meteen = location.hash.includes("home"); if (meteen) { main.classList.add("meteen"); main.classList.remove("welkom"); } // #home slaat de opening over
const vraag = new URLSearchParams(location.search), PROFIEL = "philearn-sandbox678-profiel", bewaard = () => { try { return JSON.parse(localStorage.getItem(PROFIEL))?.avatar; } catch (e) { return null; } };
const wieVan = vraag.get("wie") || bewaard(); // de avatar kies je een keer; daarna pas je hem aan bij instellingen
if (!wieVan && !vraag.has("wb")) location.replace("kies.html" + location.search + location.hash);
/* welke training past nu? Dezelfde volgorde als binnen een training (kennis/00_principes.md, eigenaar 01-01): wat wegzakt of hapert weegt het zwaarst, dan wat nog nooit gedaan is, dan de rest;
   en hoe langer iets niet langskwam, hoe eerder. Wat net geoefend is, komt niet meteen weer. Gelijk? Dan wisselt het per bezoek. */
function standVan(T) { try { const k = "philearn-sandbox678-" + T.id; return JSON.parse(window.__wb && vraag.has("wb") ? window.__wb.doos(vraag.get("wb"))[k] : localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
function watPast(nr) {
  const d = new Date(), dag = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), TAAL_REKENEN = ["rekenmuur", "tafels", "spelling-een-of-twee", "werkwoorden", "zinnen"];
  const kies = groepen => { // groepen: lijsten van trainingen; de werelddelen zijn samen een onderwerp
    const n = groepen.length, D = groepen.map(g => g.map(standVan)), laatst = D.map(g => g.map(x => x.lastPlayed || "").sort().pop());
    const punten = D.map((g, i) => { if (!laatst[i]) return 2 * n; const s = g.flatMap(x => Object.values(x.stones || {})).filter(s => s.n);
      const toe = s.some(s => s.due == null || s.due <= dag || (s.hist || []).filter(x => !x).length > 1); return (toe ? 4 : 1) * laatst.filter(x => x > laatst[i]).length; });
    return groepen[punten.map((p, i) => [p, (i - nr + n * 1e4) % n, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1])[0][2]]; };
  const wereld = TRAININGEN.filter(T => !TAAL_REKENEN.includes(T.id)), deel = kies([...TRAININGEN.filter(T => TAAL_REKENEN.includes(T.id)).map(T => [T]), wereld]);
  return TRAININGEN.indexOf(deel.length > 1 ? kies(deel.map(T => [T]))[0] : deel[0]);
}
const S = { wie: AVATAR[wieVan] ? wieVan : "maker", moment: vast || (bos ? bos.naam : "avond"), dag: dagVan(new Date()), wat: watPast(nr), stap: 0, open: false, nr, soort: "rijzen" };

klaarVoorGlas = true;

/* ---------- tekst en maat ---------- */
const groetZin = () => {
  const G = GROET[S.wie], gewoon = G[S.moment], per = G[S.dag] || [];
  const rij = /winter|lente|zomer|herfst/.test(S.dag) ? gewoon.flatMap((z, i) => per[i] ? [z, per[i]] : [z]) : per;
  return rij[S.nr % rij.length];
};
/* de eerste korte zin bereidt voor (gedempt), de rest zegt het (wit) */
const zetGroet = zin => {
  if (zetGroet.nu === zin) return;
  zetGroet.nu = zin;
  const m = zin.match(/^(.{2,22}?[.?!]) (.+)$/), delen = m ? [["licht", m[1]], ["vet", m[2]]] : [["vet", zin]];
  $("#groet").innerHTML = delen.map(([k, t]) => `<span class="${k}">${letters(t)}<span class="stem">${t}</span></span>`).join("");
};
/* een maat voor alle namen, hooguit 55: de langste past. Lange namen (meer dan 16 tekens) mogen over twee regels, waar de regels het meest gelijk zijn */
const MAX = 55, meter = document.createElement("canvas").getContext("2d");
const breed = t => { meter.font = `600 ${MAX}px G`; return meter.measureText(t).width - t.length * .04 * MAX; };
const ruimte = () => $("#blok .tekst").clientWidth;
const regels = (t, ruim) => {
  if (t.length <= 16 || breed(t) <= ruim) return [t];
  const w = t.split(" "), langst = p => Math.max(...p.map(breed));
  return w.slice(1).map((_, i) => [w.slice(0, i + 1).join(" "), w.slice(i + 1).join(" ")]).reduce((a, b) => langst(b) < langst(a) ? b : a);
};
const zetTitel = () => {
  /* smal staat de avatar ernaast: daar krijgt elke naam zijn eigen maat, hooguit 34 */
  const ruim = ruimte(), smal = innerWidth <= 720, langst = Math.max(...(smal ? [TRAININGEN[S.wat]] : TRAININGEN).flatMap(T => regels(naamVan(T), ruim)).map(breed));
  wortel.style.setProperty("--maat", Math.floor(Math.min(smal ? 34 : MAX, MAX * ruim / langst * .985)) + "px");
  $("#titel").innerHTML = regels(naamVan(TRAININGEN[S.wat]), ruim).map(r => `<span>${r} </span>`).join("");
};
const zetAvatar = () => { if (ik.getAttribute("wie") !== S.wie) ik.setAttribute("wie", S.wie); };
const passen = () => { horizon(); zetTitel(); if (main.classList.contains("welkom")) sta(); };
/* waar de leerling is in een training: het onderdeel dat de app nu zou geven. De zin op Home hoort daarbij. Welke vragen er komen, bepaalt de app (eigenaar, 30-12 21:19) */
const stapVan = T => {
  if (T.id === "tafels") return T.stappen.length - 1; // alle tafels door elkaar
  try { const k = "philearn-sandbox678-" + T.id, d = window.__wb && vraag.has("wb") ? window.__wb.doos(vraag.get("wb"))[k] : localStorage.getItem(k); return Math.min(T.stappen.length, JSON.parse(d).stage || 1) - 1; } catch (e) { return 0; }
};
const toon = () => {
  const T = TRAININGEN[S.wat]; S.stap = Math.min(S.stap, T.stappen.length - 1);
  const zinnen = T.stappen[S.stap][1][S.wie];
  zetGroet(groetZin()); zetAvatar();
  $("#thema").textContent = themaVan(T);
  $("#zin").textContent = S.open ? "Vraag 4 van 10. Je ronde staat nog klaar." : zinnen[S.nr % zinnen.length];
  $("#blok").setAttribute("aria-label", `${S.open ? "ga verder" : "start training"}: ${naamVan(T)}. ${$("#zin").textContent}`);
  wortel.style.setProperty("--av", AVATAR[S.wie][1]); wortel.style.setProperty("--av-diep", AVATAR[S.wie][2]); wortel.dataset.moment = S.moment;
  if (bos && bos.naam !== S.moment) bos.moment(S.moment);
  passen();
};

/* ---------- een thema open en dicht ----------
   Een tijdlijn, vooruit en achteruit. Elke beweging heeft een begin en een duur, en alle bewegingen eindigen op hetzelfde moment: daardoor loopt hij achteruit precies omgekeerd. */
const ZACHT = "cubic-bezier(.2,.7,.2,1)", SCHUIF = "cubic-bezier(.6,0,.15,1)", VAL = "cubic-bezier(.5,0,.8,.5)", TERUG = 1.25;
const HIER = { opacity: 1, transform: "none" }, vanaf = transform => [{ opacity: 0, transform }, HIER];
/* de vier manieren waarop letters binnenkomen (kiezen kan bij instellingen) */
const KOMT = {
  rijzen: () => vanaf("translateY(.75em)"),
  schuiven: n => vanaf(`translateY(${n % 2 ? .9 : -.9}em)`),
  kantelen: () => vanaf("translateY(.4em) rotate(38deg)"),
  veren: () => [{ opacity: 0, transform: "translateY(.5em) scale(.3)" }, { opacity: 1, transform: "translateY(-.14em) scale(1.12)", offset: .55 }, HIER],
};
let film = [], duur = 0, gekozen = null, open = false, beurt = 0; // gekozen: het thema dat open is of nog aan het sluiten is

const enkel = g => g.classList.contains("enkel"); // een thema met maar een oefening: geen tussenlaag, de oefening gaat meteen open
const maak = g => {
  const lijst = [], zet = (e, beelden, van, lang, easing = ZACHT) => lijst.push({ e, beelden, van, lang, easing });
  const hoogte = g.offsetHeight + g.querySelector(".klap").offsetHeight, naarMidden = Math.round((innerHeight - hoogte) / 2 - g.getBoundingClientRect().top);
  const over = Math.min(0, Math.round(innerWidth - parseFloat(getComputedStyle(start).paddingLeft) - g.querySelector(".klap").getBoundingClientRect().right)); // steekt het blok rechts uit (telefoon gekanteld), dan schuift het ook opzij
  zet($("#focus"), [{ opacity: 0 }, { opacity: 1 }], 0, 620, "ease-out");
  for (const e of [$("#kopdeel"), $("#kopglas"), start]) zet(e, [{ opacity: 1 }, { opacity: 0 }], 0, 300, "ease-out");
  for (const e of [...themas, tuin]) {
    if (e === g) continue;
    (e === tuin ? e : e.firstChild).querySelectorAll(".l").forEach((l, n) => zet(l, [HIER, { opacity: 0, transform: `translateY(1.1em) rotate(${n % 2 ? 24 : -24}deg)` }], n * 20, 380, VAL));
    zet(e.querySelector(".teken,.pijl"), [{ opacity: 1 }, { opacity: 0 }], 0, 220);
  }
  if (enkel(g)) diep.enkel.deel(g, zet);
  else zet(g, [{ transform: "none" }, { transform: `translate(${over}px,${naarMidden}px)` }], 140, 620, SCHUIF);
  if (!enkel(g)) g.querySelectorAll(".keus").forEach((k, i) => {
    const van = 520 + i * 110;
    zet(k.querySelector(".icoon"), vanaf("translateY(13px)"), van, 480);
    k.querySelectorAll(".l").forEach((l, n) => zet(l, KOMT[S.soort](n), van + n * 22, 520));
    zet(k.querySelector("small"), vanaf("translateY(8px)"), van + 180, 460);
  });
  if (rustig) for (const b of lijst) { b.van = 0; b.lang = 1; }
  duur = Math.max(...lijst.map(b => b.van + b.lang));
  film = lijst.map(({ e, beelden, van, lang, easing }) => e.animate(beelden, { delay: van, duration: lang, endDelay: duur - van - lang, easing, fill: "both" }));
};
const wis = () => { for (const a of film) a.cancel(); film = []; };
const naAfloop = doe => { const mijn = ++beurt; Promise.all(film.map(a => a.finished)).then(() => { if (mijn === beurt) doe(); }, () => {}); };
const stand = aan => {
  open = aan;
  main.classList.toggle("open", aan);
  for (const g of themas) g.firstChild.setAttribute("aria-expanded", aan && g === gekozen);
  for (const e of [...themas, tuin, start, $("#kopdeel")]) e.inert = aan && (e !== gekozen || enkel(e));
};
/* open en stil: de letters van de oefeningen zijn weer van de stylesheet (voor het aanwijzen), de rest houdt zijn eindstand vast */
const klaar = () => {
  gekozen.classList.add("klaar");
  if (enkel(gekozen)) diep.enkel.stil();
  if (vinger) {
    if (bos) bos.stop(); // onder het glas staat het bos stil: dat scheelt de telefoon de meeste rekentijd
    const mijn = beurt; gekozen.querySelectorAll(".film").forEach((f, i) => setTimeout(() => { if (mijn === beurt) speel(f); }, 300 + i * 900)); // zonder aanwijzen: elk icoon laat zich een keer zien
  }
  film = film.filter(a => { if (!a.effect.target.closest(".keus,.pad,.kies")) return true; a.cancel(); return false; });
};
const openen = g => {
  if (gekozen && gekozen !== g) return;
  gekozen = g; main.classList.add("bezig"); g.classList.add("aan"); stand(true);
  if (film.length) for (const a of film) { a.playbackRate = 1; a.play(); } else { if (enkel(g)) { const k = g.querySelector(".keus"); diep.enkel.vul(k, k.dataset.id, g.firstChild.getAttribute("aria-label")); } maak(g); } // tijdens het sluiten: keer om
  naAfloop(klaar);
};
const sluiten = () => {
  if (!open) return;
  if (vinger && bos) bos.start();
  let nu = film[0].currentTime;
  if (gekozen.classList.contains("klaar")) { gekozen.classList.remove("klaar"); wis(); maak(gekozen); nu = duur; }
  for (const a of film) { a.currentTime = nu; a.playbackRate = -TERUG; a.play(); }
  stand(false);
  naAfloop(() => { gekozen.classList.remove("aan"); if (enkel(gekozen)) diep.enkel.weg(); wis(); gekozen = null; main.classList.remove("bezig"); });
};
for (const g of themas) g.firstChild.onclick = () => open ? sluiten() : openen(g);

/* ---------- een laag dieper: jouw training en wat je zelf kiest (diep.js) ---------- */
/* de zin bij jouw training: dezelfde zinnen als op Home, van de stap die nu past */
const jouw = id => {
  const T = TRAININGEN.find(t => t.id === (id === "topo" ? "wereld" : id)), stap = stapVan(T), z = T.stappen[stap][1][S.wie];
  return { zin: z[S.nr % z.length], opdracht: { id: T.id } };
};
const zinVan = id => jouw(id).zin;
$("#blok").addEventListener("click", () => { const T = TRAININGEN[S.wat]; gang.open($("#blok"), { id: T.id }, main.classList.contains("vloeibaar")); });
tuin.onclick = () => { if (!gekozen) gang.open(tuin, { id: "tuin" }); };
let diep = null; // pas na speel, zie onder
for (const k of document.querySelectorAll(".keus")) k.addEventListener("click", () => { if (gekozen?.classList.contains("klaar")) { beurt++; diep.open(gekozen, k, k.dataset.id, k.dataset.naam, gekozen.firstChild.getAttribute("aria-label")); } });
$("#diep").addEventListener("click", e => { if (e.target.closest("[data-terug]")) diep.diepte ? diep.terug() : sluiten(); });
const naarHome = async () => { while (diep.diepte) await diep.terug(1.6); sluiten(); };
document.addEventListener("click", e => { if (open && !e.target.closest("button,#proef")) naarHome(); });
addEventListener("keydown", e => { if (gang.stand !== "dicht") return; if (e.key === "Escape" && diep.diepte) diep.terug(); else if (e.key === "Escape" && open) { const kop = gekozen.firstChild; sluiten(); kop.focus(); } });

/* ---------- opening en Home ----------
   Er is maar een avatar: de avatar in het blok. In de opening staat hij heel en groot op zijn plaats, met zijn voeten op de gulden snede; daarna vliegt hij naar het blok en komt de ring om hem heen (schijf.js). */
const sta = () => { const p = $("#plaats").getBoundingClientRect(), licht = $("#donker").style; licht.setProperty("--ax", p.left + p.width / 2 + "px"); licht.setProperty("--ay", p.top + p.height * .45 + "px"); ik.sta({ left: p.left, top: p.top, height: p.height }); };
let wacht = 0;
const scherm = async welkom => {
  clearTimeout(wacht);
  main.classList.toggle("welkom", welkom); main.classList.toggle("vliegt", !welkom);
  for (const e of [start, raam, $("#instel")]) e.inert = welkom;
  $("#welkom").inert = !welkom;
  if (welkom) { setTimeout(gang.laad, 700); /* de oefening komt al tijdens de begroeting binnen */ sta(); wacht = setTimeout(() => scherm(false), ik.a.film ? 4700 : 3200); ik.leef(ik.a.film ? 150 : 500); /* de opening duurt zo lang als zijn filmpje */ const g = $("#groet"); g.classList.remove("nieuw"); void g.offsetWidth; g.classList.add("nieuw"); return; }
  haal(); await ik.land(); main.classList.remove("vliegt");
};
$("#welkom").onclick = e => { e.stopPropagation(); scherm(false); };
/* op Home leeft hij mee: bij aanwijzen zijn filmpje, en daarna af en toe */
const leef = e => e.leef();
$("#blok").addEventListener("pointerenter", () => { if (!main.classList.contains("vliegt")) leef(ik); });
setInterval(() => { if (!document.hidden && !gekozen && gang.stand === "dicht" && !main.classList.contains("welkom")) leef(ik); }, 13000);

/* het filmpje van een icoon: speelt een keer bij aanwijzen, tikken of focus, en maakt zijn beweging altijd af */
const speel = f => {
  if (rustig || !f.style.backgroundImage || f.classList.contains("speelt")) return;
  const n = +f.dataset.n, rijen = Math.ceil(n / 6) - 1, van = performance.now();
  const stap = nu => {
    const i = Math.max(0, Math.floor((nu - van) / 72));
    if (i >= n) return f.classList.remove("speelt");
    f.style.backgroundPosition = `${i % 6 * 20}% ${Math.floor(i / 6) / rijen * 100}%`; f.classList.add("speelt"); requestAnimationFrame(stap);
  };
  stap(van);
};
diep = maakDiep({ letters, speel, zin: zinVan, soort: () => S.soort, leef,
  wie: () => `<av-schijf class="wie" wie="${S.wie}" aria-hidden="true"></av-schijf>`, KOMT, ZACHT, SCHUIF, VAL, HIER, vanaf, rustig, TERUG, ga: (knop, opdracht, eigen) => gang.open(knop, eigen ? jouw(opdracht.id).opdracht : opdracht) });
/* de filmpjes (samen 1 MB) komen pas na de opening binnen, zodat het bos en de avatar voorgaan */
const haal = async () => { await new Promise(k => setTimeout(k, 300)); await gang.laad(); /* de oefening gaat voor */ for (const f of document.querySelectorAll(".film:not([style*=url])")) { const b = new Image(); b.src = f.dataset.beeld; b.decode().then(() => { f.style.backgroundImage = `url(${f.dataset.beeld})`; }, () => {}); } };
for (const f of document.querySelectorAll(".film")) for (const wat of ["pointerenter", "pointerdown", "focus"]) f.closest(".keus").addEventListener(wat, () => speel(f));

/* het licht op een vlak volgt de aanwijzer */
addEventListener("pointermove", e => {
  const k = e.target.closest?.(".vlak"); if (!k) return;
  const r = k.getBoundingClientRect(); k.style.setProperty("--mx", e.clientX - r.left + "px"); k.style.setProperty("--my", e.clientY - r.top + "px");
}, { passive: true });

/* ---------- begin ---------- */
const inst = maakInst({ S, main, bos, vinger, rustig, letters, vanaf, ZACHT, TERUG, kies: wie => { S.wie = wie; if (!vraag.has("wb")) try { localStorage.setItem(PROFIEL, JSON.stringify({ avatar: wie })); } catch (e) { /* dan geldt hij alleen nu */ } toon(); gang.laad(); } });
window.__stel = (k, w) => { S[k] = w; if (k === "wat") S.stap = stapVan(TRAININGEN[w]); toon(); }; window.__stel.T = TRAININGEN; // voor de toetsen
maakDieren({ raam, wei: $("#wei"), lucht: $("#lucht"), bos, rustig, verberg: () => !!gekozen || inst.open || gang.stand !== "dicht" });
addEventListener("resize", () => { passen(); if (open) { wis(); maak(gekozen); for (const a of film) a.finish(); klaar(); diep.schik(gekozen); } });
S.stap = stapVan(TRAININGEN[S.wat]); toon();
/* de drie seconden tellen pas als letter en avatar er zijn (met een grens, zodat niemand blijft hangen) */
await Promise.race([Promise.all([document.fonts.ready, klaarVoor(S.wie, !meteen)]), new Promise(k => setTimeout(k, 2500))]);
passen(); main.classList.remove("stil");
if (meteen) { $("#welkom").inert = true; haal(); } else scherm(true);
