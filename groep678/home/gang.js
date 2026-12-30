/* De gang van Home naar de oefening en terug. Een regel voor elke knop: wat je aantikt groeit uit tot de oefening zelf, in de kleur van die oefening. Er is een avatar: hij gaat in een beweging van de knop
   naar zijn plek linksboven, en daar neemt de Home-knop van de app hem over, in dezelfde houding (eigenaar, 30-12 22:18; daarvoor stond hij onderweg stil in het midden, met een tweede linksboven).
   Het blok op Home groeit als glas in het bos (glas.js), de andere knoppen als een vlak. Terug is dezelfde tijdlijn, achteruit.
   De oefening is de echte app (uit/app, zie app.sh). Hij wordt na de opening alvast geladen. */
const DUUR = 760, SCHUIF = "cubic-bezier(.6,0,.15,1)", ZACHT = "cubic-bezier(.2,.7,.2,1)", TERUG = 1.25;
/* de grond van elke oefening, zodat het vlak al de kleur heeft van wat erin komt */
const BODEM = { tafels: "#2f452e", tuin: "#2b3741" }, ZEE = "#9ec4b4", LANDEN = ["europa", "azie", "afrika", "noord-amerika", "zuid-amerika", "oceanie", "wereld"], bodem = id => BODEM[id] || (LANDEN.includes(id) ? ZEE : "#fff");

export function maakGang({ main, rustig, wie, opHeen, opTerug, naarHome }) {
  const doos = document.querySelector("#gang"), vlak = doos.querySelector(".gang-vlak"), ik = doos.querySelector(".gang-wie"), raam = doos.querySelector("iframe");
  const mee = new URLSearchParams(location.search); // in de werkbank: welk raam, en eerste keer of terugkomen
  let film = [], van = null, stand = "dicht", omkeren = false, geladen = null, voorWie = "", klaar = null;
  addEventListener("message", e => {
    if (e.source !== raam.contentWindow) return;
    if (e.data?.leeratelier === "klaar") klaar?.();
    if (e.data?.leeratelier === "home") dicht();
  });
  /* de app kent de avatar van Home; een andere avatar is opnieuw laden */
  const laad = () => {
    if (geladen && voorWie === wie()) return geladen;
    voorWie = wie();
    geladen = new Promise(k => { klaar = k; });
    raam.src = (window.LEER_APP || "app/index.html?") + "brug=1&wie=" + voorWie + (mee.get("wb") ? "&wb=" + encodeURIComponent(mee.get("wb")) : "") + (mee.get("stand") === "terug" ? "&vul=1" : "");
    return geladen;
  };
  /* waar de Home-knop van de app staat: gemeten als hij er is, anders uitgerekend (homeknop.js en --pl-plek in stijl-site.css) */
  const thuis = () => { try { return raam.contentDocument.querySelector(".thuisknop"); } catch (e) { return null; } };
  const doel = id => { const r = thuis()?.getBoundingClientRect(), W = doos.clientWidth, rand = W <= 720 ? 21 : 34; return r?.width ? { x: r.left, y: r.top, d: r.width } : { x: id === "tuin" ? 16 : rand, y: id === "tuin" ? 16 : 18, d: Math.max(70, Math.min(89, (W - 2 * rand - 39) / 4)) }; };
  const naar = p => `translate(${p.x + p.d / 2 - doos.clientWidth / 2}px,${p.y + p.d / 2 - doos.clientHeight / 2}px) scale(${p.d / 144})`;
  /* de houding gaat mee van het ene raam naar het andere; elk raam heeft zijn eigen klok */
  const overnemen = a => { const kop = thuis()?.querySelector(".thuis"); if (!kop?.beeld) return; const [uit, erin] = a ? [ik, kop] : [kop, ik], d = (a ? 1 : -1) * (performance.timeOrigin - raam.contentWindow.performance.timeOrigin); erin.f = uit.f; erin.t0 = uit.t0 + d; erin.k0 = uit.k0 + d; erin.klaar = false; erin.beeld((a ? raam.contentWindow : window).performance.now()); };
  const toonThuis = aan => { try { raam.contentDocument.documentElement.classList.toggle("onderweg", !aan); } catch (e) { /* dan staat hij er gewoon */ } };
  const tijdlijn = (knop, glas, id) => {
    const lijst = [], zet = (e, beelden, begin, lang, easing = ZACHT, pseudoElement) => lijst.push([e, beelden, begin, lang, easing, pseudoElement]);
    const r = knop.getBoundingClientRect(), k = doos.getBoundingClientRect(), W = k.width, H = k.height;
    if (glas) {
      zet(vlak, [{ opacity: 0 }, { opacity: 1 }], 400, 260, "ease-in");
      for (const e of knop.querySelectorAll(".tekst")) zet(e, [{ opacity: 1 }, { opacity: 0 }], 0, 200, "ease-out");
      for (const e of [document.querySelector("#raam"), document.querySelector("#kopdeel"), document.querySelector("#lucht")]) zet(e, [{ opacity: 1 }, { opacity: 0 }], 0, 240, "ease-out");
    } else {
      zet(vlak, [{ opacity: 0 }, { opacity: 1 }], 0, 160, "ease-out");
      zet(vlak, [{ clipPath: `inset(${r.top}px ${W - r.right}px ${H - r.bottom}px ${r.left}px round ${getComputedStyle(knop).borderTopLeftRadius})` }, { clipPath: "inset(0px 0px 0px 0px round 0px)" }], 60, 600, SCHUIF);
    }
    const bron = knop.querySelector(".wie"), b = bron && bron.getBoundingClientRect(), s = b ? b.width / 144 : 0;
    const eind = naar(doel(id));
    zet(ik, [{ transform: b ? `translate(${b.left + b.width / 2 - W / 2}px,${b.top + b.height / 2 - H / 2}px) scale(${s})` : eind }, { transform: eind }], 40, 640, SCHUIF);
    zet(ik.querySelector("i"), [{ opacity: b ? 0 : 1 }, { opacity: 1 }], 200, 480, "linear", "::before"); zet(ik.querySelector("canvas"), [{ scale: b ? 1 : 1.07 }, { scale: 1.07 }], 40, 640, SCHUIF); // de ring krijgt onderweg de kleur van de Home-knop
    zet(ik, [{ opacity: b ? 1 : 0 }, { opacity: 1 }], b ? 0 : 260, b ? 1 : 260);
    if (bron) zet(bron, [{ opacity: 0 }, { opacity: 0 }], 0, 1);
    return lijst.map(([e, beelden, begin, lang, easing, pseudoElement]) => e.animate(beelden, { ...(rustig ? { duration: 1, fill: "both" } : { delay: begin, duration: lang, endDelay: DUUR - begin - lang, easing, fill: "both" }), ...(pseudoElement && { pseudoElement }) }));
  };
  const af = () => Promise.all(film.map(a => a.finished)).catch(() => {});
  async function open(knop, opdracht, glas = false) {
    if (stand !== "dicht") return;
    stand = "heen"; van = { knop, glas, id: opdracht.id }; doos.style.setProperty("--bodem", bodem(opdracht.id)); main.inert = true; main.classList.add("weg");
    const er = laad(); ik.setAttribute("wie", wie()); { const b = knop.querySelector(".wie"); if (b) ik.neem(b); } // dezelfde houding: je ziet geen wissel
    ik.style.visibility = ""; doos.hidden = false; film = tijdlijn(knop, glas, opdracht.id); await af();
    opHeen(); ik.classList.add("wacht"); // laadt de app nog, dan ademt de avatar op zijn plek
    await er; toonThuis(false); const wat = await raam.contentWindow.__start(opdracht); ik.classList.remove("wacht"); await new Promise(requestAnimationFrame);
    { const p = naar(doel(opdracht.id)); if (getComputedStyle(ik).transform !== new DOMMatrix(p).toString()) film.push(ik.animate([{ transform: p }], { duration: rustig ? 1 : 160, easing: ZACHT, fill: "forwards" })); } // staat de knop toch net ergens anders
    doos.dataset.wat = wat || ""; raam.inert = false;
    await raam.animate([{ opacity: 0 }, { opacity: 1 }], { duration: rustig ? 1 : 300, easing: "ease-out", fill: "forwards" }).finished;
    overnemen(true); toonThuis(true); ik.style.visibility = "hidden";
    raam.focus(); stand = "open"; if (omkeren) dicht();
  }
  async function dicht() {
    if (stand === "heen") { omkeren = true; return; } // Home getikt terwijl de oefening nog verschijnt: meteen erna terug
    if (stand !== "open") return;
    stand = "terug"; omkeren = false;
    /* Home is altijd de homepage: kwam je uit een menu, dan gaat dat achter de oefening dicht en loopt de weg terug via het blok */
    const huis = naarHome(van.knop), id = van.id; if (huis) van = { ...huis, id };
    for (const a of film) a.cancel(); film = tijdlijn(van.knop, van.glas, id); for (const a of film) { a.pause(); a.currentTime = rustig ? 1 : DUUR; } // vanaf waar de Home-knop nu staat
    overnemen(false); ik.style.visibility = ""; toonThuis(false);
    opTerug();
    raam.inert = true; await raam.animate([{ opacity: 1 }, { opacity: 0 }], { duration: rustig ? 1 : 180, easing: "ease-out", fill: "forwards" }).finished;
    for (const a of raam.getAnimations()) a.cancel(); raam.contentWindow.__leeg?.(); toonThuis(true); // nu pas gaat de oefening weg: anders zag je even wat erachter zit
    for (const a of film) { a.playbackRate = -TERUG; a.play(); }
    await af(); { const b = van.knop.querySelector(".wie"); if (b) b.neem(ik); } for (const a of film) a.cancel();
    film = []; doos.hidden = true; main.inert = false; main.classList.remove("weg"); stand = "dicht"; van.knop.focus({ preventScroll: true, focusVisible: false }); van = null;
  }
  return { open, laad, get stand() { return stand; },
    /* hoe ver het glas van het blok open is, van 0 tot 1 (voor glas.js) */
    get glas() { if (!van?.glas || !film.length) return 0; const t = Math.max(0, Math.min(1, ((film[0].currentTime ?? 0) - 40) / 620)); return t * t * t * (t * (6 * t - 15) + 10); } };
}
