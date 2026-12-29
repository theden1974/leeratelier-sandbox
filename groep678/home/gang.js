/* De gang van Home naar de oefening en terug. Een regel voor elke knop: wat je aantikt groeit uit tot het hele scherm, de avatar komt mee naar het midden, en daaruit verschijnt de oefening.
   Het blok op Home groeit als glas in het bos (glas.js), de andere knoppen als een vlak. Terug is dezelfde tijdlijn, achteruit.
   De oefening is de echte app (uit/app, zie app.sh). Hij wordt na de opening alvast geladen. */
const DUUR = 760, SCHUIF = "cubic-bezier(.6,0,.15,1)", ZACHT = "cubic-bezier(.2,.7,.2,1)", TERUG = 1.25;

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
  const tijdlijn = (knop, glas) => {
    const lijst = [], zet = (e, beelden, begin, lang, easing = ZACHT) => lijst.push([e, beelden, begin, lang, easing]);
    const r = knop.getBoundingClientRect(), k = doos.getBoundingClientRect(), W = k.width, H = k.height;
    if (glas) {
      zet(vlak, [{ opacity: 0 }, { opacity: 1 }], 400, 260, "ease-in");
      for (const e of knop.querySelectorAll(".tekst")) zet(e, [{ opacity: 1 }, { opacity: 0 }], 0, 200, "ease-out");
      for (const e of [document.querySelector("#raam"), document.querySelector("#kopdeel"), document.querySelector("#lucht")]) zet(e, [{ opacity: 1 }, { opacity: 0 }], 0, 240, "ease-out");
    } else {
      zet(vlak, [{ opacity: 0 }, { opacity: 1 }], 0, 160, "ease-out");
      zet(vlak, [{ clipPath: `inset(${r.top}px ${W - r.right}px ${H - r.bottom}px ${r.left}px round ${getComputedStyle(knop).borderTopLeftRadius})` }, { clipPath: "inset(0px 0px 0px 0px round 0px)" }], 60, 600, SCHUIF);
    }
    const bron = knop.querySelector(".wie"), b = bron && bron.getBoundingClientRect(), s = b ? b.width / 144 : .6;
    const dx = b ? b.left + b.width / 2 - W / 2 : 0, dy = b ? b.top + b.height / 2 - H / 2 : 34;
    zet(ik, [{ transform: `translate(${dx}px,${dy}px) scale(${s})` }, { transform: "none" }], 40, 640, SCHUIF);
    zet(ik, [{ opacity: b ? 1 : 0 }, { opacity: 1 }], b ? 0 : 260, b ? 1 : 260);
    if (bron) zet(bron, [{ opacity: 0 }, { opacity: 0 }], 0, 1);
    return lijst.map(([e, beelden, begin, lang, easing]) => e.animate(beelden, rustig ? { duration: 1, fill: "both" } : { delay: begin, duration: lang, endDelay: DUUR - begin - lang, easing, fill: "both" }));
  };
  const af = () => Promise.all(film.map(a => a.finished)).catch(() => {});
  async function open(knop, opdracht, glas = false) {
    if (stand !== "dicht") return;
    stand = "heen"; van = { knop, glas }; main.inert = true; main.classList.add("weg");
    const er = laad(); ik.setAttribute("wie", wie()); { const b = knop.querySelector(".wie"); if (b) ik.neem(b); } // dezelfde houding: je ziet geen wissel
    doos.hidden = false; film = tijdlijn(knop, glas); await af();
    opHeen(); ik.classList.add("wacht"); // laadt de app nog, dan ademt de avatar
    await er; const wat = await raam.contentWindow.__start(opdracht); ik.classList.remove("wacht");
    doos.dataset.wat = wat || ""; raam.inert = false;
    await raam.animate([{ opacity: 0, transform: "translateY(13px)" }, { opacity: 1, transform: "none" }], { duration: rustig ? 1 : 420, easing: ZACHT, fill: "forwards" }).finished;
    raam.focus(); stand = "open"; if (omkeren) dicht();
  }
  async function dicht() {
    if (stand === "heen") { omkeren = true; return; } // Home getikt terwijl de oefening nog verschijnt: meteen erna terug
    if (stand !== "open") return;
    stand = "terug"; omkeren = false;
    /* Home is altijd de homepage: kwam je uit een menu, dan gaat dat achter de oefening dicht en loopt de weg terug via het blok */
    const huis = naarHome(van.knop); if (huis) { for (const a of film) a.cancel(); van = huis; film = tijdlijn(huis.knop, huis.glas); for (const a of film) { a.pause(); a.currentTime = rustig ? 1 : DUUR; } }
    opTerug();
    raam.inert = true; await raam.animate([{ opacity: 1 }, { opacity: 0 }], { duration: rustig ? 1 : 220, easing: "ease-out", fill: "forwards" }).finished;
    for (const a of raam.getAnimations()) a.cancel();
    for (const a of film) { a.playbackRate = -TERUG; a.play(); }
    await af(); { const b = van.knop.querySelector(".wie"); if (b) b.neem(ik); } for (const a of film) a.cancel();
    film = []; doos.hidden = true; main.inert = false; main.classList.remove("weg"); stand = "dicht"; van.knop.focus({ preventScroll: true, focusVisible: false }); van = null;
  }
  return { open, laad, get stand() { return stand; },
    /* hoe ver het glas van het blok open is, van 0 tot 1 (voor glas.js) */
    get glas() { if (!van?.glas || !film.length) return 0; const t = Math.max(0, Math.min(1, ((film[0].currentTime ?? 0) - 40) / 620)); return t * t * t * (t * (6 * t - 15) + 10); } };
}
