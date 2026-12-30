/* Instellingen voor het kind: voor nu alleen je avatar kiezen, en de tekst gaat daarover. Dezelfde tijdlijn als een thema: donker glas over het bos, al het andere weg, en dicht is hetzelfde achteruit. */
import { AVATARS } from "./schijf.js";
const KOP = "kies je avatar", ZIN = "Die gaat mee naar elke oefening. Wisselen kan altijd.";

export function maakInst({ S, main, bos, vinger, rustig, letters, vanaf, ZACHT, TERUG, kies }) {
  const el = document.querySelector("#inst"), knop = document.querySelector("#instel"), weg = ["#kopdeel", "#kopglas", "#start", "#raam", "#lucht"].map(s => document.querySelector(s)), focus = document.querySelector("#focus");
  let film = [], open = false, beurt = 0, straks = 0;
  el.innerHTML = `<button class="kop" data-dicht data-vrij aria-label="instellingen, sluiten"><span class="w">${letters("instellingen")}</span><svg class="teken" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></svg></button>
    <div class="stuk"><h2>${KOP}</h2><p>${ZIN}</p></div>
    <div class="avs" role="group" aria-label="Jouw avatar">${Object.entries(AVATARS).map(([id, a]) => `<button type="button" data-av="${id}" aria-label="${a.naam}"><av-schijf class="wie" wie="${id}" aria-hidden="true"></av-schijf></button>`).join("")}</div>`;
  const avs = [...el.querySelectorAll("[data-av]")], stand = () => avs.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.av === S.wie)));
  for (const b of avs) {
    b.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") b.firstChild.leef(); });
    b.addEventListener("click", () => { kies(b.dataset.av); stand(); b.firstChild.leef(); clearTimeout(straks); straks = setTimeout(eruit, rustig ? 300 : 610); }); // je ziet even wie je koos, en dan ben je weer op Home (eigenaar, 30-12 22:09)
  }
  const maak = () => {
    const lijst = [], zet = (e, beelden, van, lang, easing = ZACHT) => lijst.push({ e, beelden, van, lang, easing });
    zet(focus, [{ opacity: 0 }, { opacity: 1 }], 0, 520, "ease-out"); for (const e of weg) zet(e, [{ opacity: 1 }, { opacity: 0 }], 0, 300, "ease-out");
    el.querySelectorAll(".l").forEach((l, n) => zet(l, vanaf("translateY(.75em)"), 200 + n * 22, 480)); zet(el.querySelector(".teken"), [{ opacity: 0, transform: "rotate(0deg)" }, { opacity: 1, transform: "rotate(45deg)" }], 380, 480);
    avs.forEach((b, i) => zet(b, vanaf("translateY(34px) scale(.7)"), 440 + i * 80, 560)); zet(el.querySelector(".stuk"), vanaf("translateY(13px)"), 300, 460);
    if (rustig) for (const b of lijst) { b.van = 0; b.lang = 1; }
    const duur = Math.max(...lijst.map(b => b.van + b.lang)); film = lijst.map(({ e, beelden, van, lang, easing }) => e.animate(beelden, { delay: van, duration: lang, endDelay: duur - van - lang, easing, fill: "both" }));
  };
  const zetStand = aan => { open = aan; main.classList.toggle("bezig", aan); for (const s of ["#kopdeel", "#start", "#raam"]) document.querySelector(s).inert = aan; el.inert = !aan; };
  const naAfloop = doe => { const mijn = ++beurt; Promise.all(film.map(a => a.finished)).then(() => { if (mijn === beurt) doe(); }, () => {}); };
  const erin = () => { if (open || main.classList.contains("bezig") && !film.length) return; stand(); el.classList.add("aan"); zetStand(true); if (film.length) for (const a of film) { a.playbackRate = 1; a.play(); } else maak(); el.querySelector("[data-dicht]").focus({ preventScroll: true }); naAfloop(() => { if (vinger && bos) bos.stop(); avs.find(b => b.dataset.av === S.wie)?.firstChild.leef(); }); };
  const eruit = () => { clearTimeout(straks); if (!open) return; if (vinger && bos) bos.start(); zetStand(false); for (const a of film) { a.playbackRate = -TERUG; a.play(); } knop.focus({ preventScroll: true }); naAfloop(() => { for (const a of film) a.cancel(); film = []; el.classList.remove("aan"); }); };
  knop.onclick = erin; el.querySelector("[data-dicht]").onclick = eruit;
  document.addEventListener("click", e => { if (open && !e.target.closest("#inst button,#instel")) eruit(); }); addEventListener("keydown", e => { if (e.key === "Escape") eruit(); });
  return { get open() { return open; } };
}
