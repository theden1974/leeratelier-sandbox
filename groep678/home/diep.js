/* Een laag dieper dan een thema: de oefening, met jouw training en meteen daaronder alles wat je zelf kunt kiezen (keuze van de eigenaar, 27-12).
   Een regel voor elke laag: wat je aantikt wordt de kop, waar je vandaan komt staat er klein boven en brengt je terug.
   Dezelfde soort tijdlijn als het openen van een thema (home.js): alles eindigt tegelijk, dus terug is precies omgekeerd. */

/* wat je zelf kunt kiezen, per oefening: [naam, voorbeeld].
   Een oefening heeft hooguit drie hoofdvormen, behalve de tafels en de wereld (keuze van de eigenaar, 28-12); welk onderdeel daarbinnen past, kiest de app. De indeling:
   rekenmuur: plus en min D1-D4, D6, D7; keer en deel D5a, D5b, D10; breuken en procenten D8, D9
   tafels: jouw training is alle tafels door elkaar (TM), kiezen is een losse tafel (T2-T10; keuze van de eigenaar, 28-12)
   een of twee: S1, S2 en S4; door elkaar (S3) hoort bij lang en kort zodra beide lukken
   werkwoorden: W1; W2 en W5; W3, W4 en W5 (sterke werkwoorden horen bij hun tijd)
   zinnen: G1-G3; G4-G7. De wereld houdt zijn werelddelen */
/* het derde deel zijn de onderdelen in de app; uit een groep start het eerste dat nog niet vlot gaat (brug.js). Bij de wereld is elke keuze een eigen training */
const KEUZES = {
  rekenmuur: [["plus en min", "38 + 7 en 0,8 + 0,5", { stenen: ["D1", "D2", "D3", "D4", "D6", "D7"] }], ["keer en deel", "7 × 8 en 56 : 7", { stenen: ["D5a", "D5b", "D10"] }], ["breuken en procenten", "¾ van 20 en 20% van 60", { stenen: ["D9", "D8"] }]],
  tafels: [2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => [String(n), `${n}, ${2 * n}, ${3 * n}`, { steen: "T" + n }]),
  "spelling-een-of-twee": [["lange klank", "boom, bomen", { steen: "S1" }], ["korte klank", "bal, ballen", { steen: "S2" }], ["de rare", "dag, dagen", { steen: "S4" }]],
  werkwoorden: [["tegenwoordige tijd", "hij werkt, hij loopt", { steen: "W1" }], ["verleden tijd", "hij werkte, hij liep", { stenen: ["W2", "W5"] }], ["voltooid deelwoord", "gewerkt, gelopen", { stenen: ["W3", "W4", "W5"] }]],
  zinnen: [["woordsoorten", "hond, vrolijk, onder", { stenen: ["G1", "G2", "G3"] }], ["zinsdelen", "onderwerp, gezegde", { stenen: ["G4", "G5", "G5b", "G6", "G7"] }]],
  topo: [["Europa", "Spanje, Polen", { id: "europa" }], ["Azië", "Japan, India", { id: "azie" }], ["Afrika", "Egypte, Kenia", { id: "afrika" }], ["Noord- en Midden-Amerika", "Canada, Cuba", { id: "noord-amerika" }], ["Zuid-Amerika", "Brazilië, Peru", { id: "zuid-amerika" }], ["Oceanië", "Australië, Fiji", { id: "oceanie" }]],
};
/* zoveel lege rand heeft het icoon links, op 89 px: zo lijnt het beeld uit met de letters */
const LEEG = { rekenmuur: 11, tafels: 6, "spelling-een-of-twee": 2, werkwoorden: 7, zinnen: 1, topo: 2 };
const TERUG_PIJL = '<svg class="terugpijl" viewBox="0 0 13 21" aria-hidden="true"><path d="M10.5 3.5l-7 7 7 7"/></svg>', PIJL = '<svg class="pijl" viewBox="0 0 26 20" aria-hidden="true"><path d="M2 10h21M15.5 2.5l7.5 7.5-7.5 7.5"/></svg>', KRUIS = '<span class="kruis"><svg class="teken" viewBox="0 0 21 21" aria-hidden="true"><path d="M10.5 3v15M3 10.5h15"/></svg></span>';

export function maakDiep({ letters, speel, zin, soort, wie, leef, KOMT, ZACHT, SCHUIF, VAL, HIER, vanaf, rustig, TERUG, ga }) {
  const doos = document.querySelector("#diep"), weg = doos.querySelector("#weg"), $ = (l, s) => l.querySelector(s);
  const terug = naam => `<button class="terug" data-terug aria-label="Terug naar ${naam}">${TERUG_PIJL}<span class="w">${letters(naam)}</span></button>`;
  const vak = e => e.getBoundingClientRect(), ZICHT = [{ opacity: 1 }, { opacity: 0 }], KLEUR = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  let lagen = [], bezig = false; // lagen: wat er open staat, de bovenste als laatste: { el, onder, plan, film, los }

  /* de letters en regels van een knop die erbij komt */
  const komt = (zet, e, van) => {
    if (e.matches(".vlak")) zet(e, [{ opacity: 0, transform: "translateY(21px)" }, HIER], van - 160, 480);
    e.querySelectorAll(".l").forEach((l, n) => zet(l, KOMT[soort()](n), van + n * 20, 480));
    e.querySelectorAll("small").forEach(s => zet(s, vanaf("translateY(8px)"), van + 160, 420));
    e.querySelectorAll("svg").forEach(s => zet(s, [{ opacity: 0 }, { opacity: 1 }], van + 260, 300));
    e.querySelectorAll(".wie").forEach(s => zet(s, [{ opacity: 0, transform: "translateY(21px) scale(.8)" }, { opacity: 1, transform: "none" }], van - 60, 560));
  };
  const valt = (zet, e) => {
    if (e.matches(".vlak")) zet(e, ZICHT, 120, 260);
    e.querySelectorAll(".l").forEach((l, n) => zet(l, [HIER, { opacity: 0, transform: `translateY(1.1em) rotate(${n % 2 ? 24 : -24}deg)` }], n * 14, 320, VAL));
    e.querySelectorAll("small,svg,.icoon,.wie").forEach(s => zet(s, ZICHT, 0, 200));
  };
  /* een woord reist van zijn oude plek naar zijn nieuwe: het oude verdwijnt in hetzelfde beeld waarin het nieuwe verschijnt */
  const reist = (zet, oud, nieuw, kleur) => {
    const a = vak(oud), b = vak(nieuw);
    zet(oud, ZICHT, 0, 1); zet(nieuw, [{ opacity: 0 }, { opacity: 1 }], 0, 1);
    zet(nieuw, [{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.height / b.height})` }, { transform: "none" }], 60, 620, SCHUIF);
    if (kleur) zet(nieuw, kleur.map(color => ({ color })), 60, 620);
  };

  /* van een open thema naar de oefening */
  const naarWeg = (g, k) => zet => {
    const av = KLEUR("--av"), klein = KLEUR("--klein");
    for (const e of g.querySelectorAll(".keus")) if (e !== k) valt(zet, e);
    zet(k.querySelector("small"), ZICHT, 0, 200); zet(g.querySelector(".teken"), ZICHT, 0, 200);
    reist(zet, g.querySelector(".kop .w"), $(weg, ".terug .w"), [av, klein]);
    reist(zet, k.querySelector(".w"), $(weg, ".naam .w"));
    if (getComputedStyle($(weg, ".icoon")).display === "none") zet(k.querySelector(".icoon"), ZICHT, 0, 200); else reist(zet, k.querySelector(".icoon"), $(weg, ".icoon"));
    zet($(weg, ".terugpijl"), [{ opacity: 0 }, { opacity: 1 }], 520, 300);
    weg.querySelectorAll(".pad").forEach((p, i) => komt(zet, p, 440 + i * 140));
    weg.querySelectorAll(".kies").forEach((e, i) => zet(e, vanaf("translateY(13px)"), 560 + i * 34, 420));
  };
  /* de inhoud. Zonder thema is de naam zelf de kop van het thema, met een kruisje om te sluiten */
  const vul = (k, id, naam, thema) => {
    const lijst = KEUZES[id];
    const keuzes = `<div class="lijst${lijst.length <= 3 ? " vormen" : id === "tafels" ? " getal" : ""}">${lijst.map(([n, v]) => `<button class="kies"${id === "tafels" ? ` aria-label="de tafel van ${n}"` : ""}><span class="w">${n}</span><small>${v}</small></button>`).join("")}</div>`;
    weg.innerHTML = `<div class="blok"><span class="icoon" style="margin-left:-${LEEG[id]}px">${k.querySelector(".icoon").innerHTML}</span><div class="titel">${thema ? `${terug(thema)}<h2 class="naam"><span class="w">${letters(naam)}</span></h2>` : `<h2 class="naam"><button class="dicht" data-terug aria-label="${naam} sluiten"><span class="w">${letters(naam)}</span>${KRUIS}</button></h2>`}</div>
      <button class="pad vlak" data-jouw aria-label="jouw training. ${zin(id)}">${wie()}<span class="tekst"><b><span class="w">${letters("jouw training")}</span>${PIJL}</b><small>${zin(id)}</small></span></button>
      ${keuzes}</div>`;
    weg.querySelectorAll(".kies").forEach((e, i) => { e.onclick = () => { if (!bezig) ga(e, { id, ...lijst[i][2] }); }; });
    $(weg, "[data-jouw]").onclick = e => { if (!bezig) ga(e.currentTarget, { id }, true); };
    for (const f of weg.querySelectorAll(".film")) { f.classList.remove("speelt"); f.style.backgroundPosition = "0 0"; }
    const w = $(weg, ".wie"); $(weg, "[data-jouw]").addEventListener("pointerenter", () => { if (!bezig) leef(w); });
  };

  const speelAf = laag => {
    const stukken = []; laag.plan((e, beelden, van, lang, easing = ZACHT) => stukken.push({ e, beelden, van, lang, easing }));
    if (rustig) for (const s of stukken) { s.van = 0; s.lang = 1; }
    laag.duur = Math.max(...stukken.map(s => s.van + s.lang));
    laag.film = stukken.map(({ e, beelden, van, lang, easing }) => e.animate(beelden, { delay: van, duration: lang, endDelay: laag.duur - van - lang, easing, fill: "both" }));
  };
  const einde = (laag, doe) => Promise.all(laag.film.map(a => a.finished)).then(doe, () => {});
  /* de laag begint waar het blok eronder begint, en schuift alleen op als hij anders rechts uitsteekt */
  const plaats = (el, links) => {
    const rand = parseFloat(getComputedStyle(el).paddingRight); el.style.paddingLeft = rand + "px";
    el.style.paddingLeft = Math.max(rand, Math.min(links, innerWidth - rand - el.firstElementChild.offsetWidth)) + "px";
  };
  const af = laag => { // open en stil: de knoppen zijn weer van de stylesheet, voor het aanwijzen
    laag.film = laag.film.filter(a => { if (!a.effect.target.closest(".pad,.kies") || !laag.el.contains(a.effect.target)) return true; a.cancel(); return false; });
    laag.af = true; bezig = false;
  };
  const erbij = (el, onder, vandaan, links, plan) => {
    if (bezig) return;
    bezig = true; el.classList.add("aan"); plaats(el, links); onder.inert = true;
    const laag = { el, onder, vandaan, links, plan }; lagen.push(laag); speelAf(laag);
    el.querySelector(".pad,.kies").focus({ preventScroll: true });
    einde(laag, () => { af(laag); el.querySelectorAll(".film").forEach(speel); el.querySelectorAll(".wie").forEach(leef); });
  };
  const opnieuw = laag => { for (const a of laag.film) a.cancel(); speelAf(laag); for (const a of laag.film) a.currentTime = laag.duur; };

  return {
    /* een thema met maar een oefening gaat meteen helemaal open. De beweging hoort dan bij de tijdlijn van home.js: vul, deel (elke keer dat die tijdlijn wordt gemaakt), stil en weg */
    enkel: {
      vul(k, id, naam) { vul(k, id, naam); weg.classList.add("aan"); $(weg, ".vlak").focus({ preventScroll: true }); },
      deel(g, zet) {
        plaats(weg, vak(g).left);
        reist(zet, g.querySelector(".kop .w"), $(weg, ".naam .w"), ["#fff", KLEUR("--av")]);
        reist(zet, g.querySelector(".teken"), $(weg, ".kruis")); zet($(weg, ".kruis svg"), [{ transform: "none" }, { transform: "rotate(45deg)" }], 60, 620, SCHUIF);
        zet($(weg, ".icoon"), vanaf("translateY(21px)"), 380, 480); komt(zet, $(weg, ".vlak"), 440);
        weg.querySelectorAll(".kies").forEach((e, i) => zet(e, vanaf("translateY(13px)"), 560 + i * 34, 420));
      },
      stil() { weg.querySelectorAll(".film").forEach(speel); weg.querySelectorAll(".wie").forEach(leef); },
      weg() { weg.classList.remove("aan"); },
    },
    get diepte() { return lagen.length; },
    /* meteen alles dicht, zonder beweging: je komt terug op Home (achter de oefening) */
    leeg() { for (const l of lagen) { for (const a of l.film) a.cancel(); l.el.classList.remove("aan"); l.onder.inert = false; } lagen.length = 0; bezig = false; },
    /* de oefening k (id, naam) van het thema g */
    open(g, k, id, naam, thema) {
      if (bezig || lagen.length) return;
      vul(k, id, naam, thema);
      erbij(weg, g, k, vak(g).left, naarWeg(g, k));
    },
    /* een laag terug; snel telt alleen als je in een keer naar Home gaat */
    async terug(snel = 1) {
      const laag = lagen.at(-1); if (!laag || laag.weg) return;
      laag.weg = true; bezig = true;
      if (laag.af) opnieuw(laag);
      for (const a of laag.film) { a.playbackRate = -TERUG * snel; a.play(); }
      await Promise.all(laag.film.map(a => a.finished)).catch(() => {});
      for (const a of laag.film) a.cancel();
      laag.el.classList.remove("aan"); laag.onder.inert = false; lagen.pop(); bezig = false;
      laag.vandaan.focus({ preventScroll: true });
    },
    /* het scherm draait of verandert van maat: alles op zijn nieuwe plek, zonder beweging */
    schik(g) {
      for (const laag of lagen) { if (laag.weg) continue; for (const a of laag.film) a.cancel(); laag.links = vak(g).left; plaats(laag.el, laag.links); }
      for (const laag of lagen) { if (laag.weg) continue; speelAf(laag); for (const a of laag.film) a.finish(); af(laag); }
    },
  };
}
