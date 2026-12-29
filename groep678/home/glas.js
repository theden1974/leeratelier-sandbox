/* Het blok op Home als vloeibaar glas. Het glas wordt in het bos zelf getekend (de film van sleutel.js), zodat het echte bos erin buigt;
   hier staat wat beweegt: de veren (aanwijzen, drukken, trekken), de golf en de zwervende lichtjes.
   De aanpak en de getallen van de veren komen uit Liquid Glass UI (liquidglass.onemorethink.dev, MIT, Bilal Abdullah Gürşen); de code is eigen. */
const veer = (omega, zeta) => { let x = 0, v = 0; return { get x() { return x; }, stoot(k) { v += k; }, zet(k) { x = k; v = 0; },
  stap(doel, dt) { for (let n = Math.ceil(dt / .008), h = dt / n; n--;) { v += (omega * omega * (doel - x) - 2 * zeta * omega * v) * h; x += v * h; } return x; }, get rust() { return Math.abs(v) < .02; } }; };
const tussen = (a, b) => a + Math.random() * (b - a), lineair = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255));
const LICHTEN = 5, REK = 55; // zoveel lichtjes; zover geeft het blok hooguit mee (px)

export function maakGlas({ doos, blok, laag, rustig, kleuren, uit = () => 0, neutraal = 1 }) {
  const hand = { x: 0, y: 0, in: false, neer: false, van: null, dx: 0, dy: 0, sleep: false };
  const dik = veer(12, .5), druk = veer(16, .6), tx = veer(17, .42), ty = veer(12, .34), vx = veer(20, .8), vy = veer(20, .8);
  const golf = { x: 0, y: 0, t: 9 };
  /* elk lichtje heeft een plek op de rand (0 tot 1), een afstand ervandaan en een helderheid, en verandert op zijn eigen tijden van gedachten */
  const L = Array.from({ length: LICHTEN }, (_, i) => ({ s: (i + Math.random() * .7) / LICHTEN, v: tussen(-.05, .05), dv: 0, uit: 0, uitDoel: 0, h: 0, hDoel: .6, wacht: tussen(0, 1.4), wachtUit: tussen(0, 2), warm: i % 2 ? .85 : .15, x: 0, y: 0 }));
  const anders = l => { l.wacht = tussen(.7, 3.4); l.dv = tussen(-1, 1) * tussen(.02, .16); l.hDoel = Math.random() < .22 ? .08 : tussen(.35, 1); };
  const omweg = l => { l.wachtUit = tussen(.9, 4.2); l.uitDoel = Math.random() < .4 ? tussen(13, 55) : tussen(-5, 5); };

  const plek = e => { hand.x = e.clientX; hand.y = e.clientY; };
  blok.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") { plek(e); if (!hand.in) { vx.zet(hand.x); vy.zet(hand.y); } hand.in = true; } });
  blok.addEventListener("pointermove", e => { plek(e); if (!hand.neer) return; hand.dx = e.clientX - hand.van[0]; hand.dy = e.clientY - hand.van[1]; if (Math.hypot(hand.dx, hand.dy) > 13) hand.sleep = true; });
  blok.addEventListener("pointerleave", () => { if (!hand.neer) hand.in = false; });
  blok.addEventListener("pointerdown", e => {
    plek(e); vx.zet(hand.x); vy.zet(hand.y); hand.in = hand.neer = true; hand.sleep = false; hand.van = [e.clientX, e.clientY]; hand.dx = hand.dy = 0; blok.setPointerCapture(e.pointerId);
    golf.x = e.clientX; golf.y = e.clientY; golf.t = 0;
    for (const l of L) { l.uitDoel = tussen(34, 89); l.wachtUit = tussen(.3, .8); l.hDoel = 1; l.wacht = tussen(.5, 1.2); } // de lichtjes schrikken op
  });
  const los = e => { if (!hand.neer) return; hand.neer = false; hand.dx = hand.dy = 0; hand.in = e.pointerType !== "touch" && blok.contains(document.elementFromPoint(e.clientX, e.clientY)); };
  blok.addEventListener("pointerup", los); blok.addEventListener("pointercancel", los);
  blok.addEventListener("click", e => { if (hand.sleep) { hand.sleep = false; e.preventDefault(); e.stopImmediatePropagation(); } }, true); // trekken is geen tik

  /* de plek van het blok zonder zijn eigen beweging */
  const rust = () => { let x = 0, y = 0; for (let e = doos; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return [x, y, doos.offsetWidth, doos.offsetHeight]; };
  const opRand = (s, b, h) => { let p = (s % 1 + 1) % 1 * 2 * (b + h); if (p < b) return [p, 0, 0, -1]; p -= b; if (p < h) return [b, p, 1, 0]; p -= h; if (p < b) return [b - p, h, 0, 1]; return [0, h - (p - b), -1, 0]; };

  const woorden = blok.querySelector(".tekst"); // na de opening komt het glas samen met de woorden
  let vorig = 0;
  /* wordt door sleutel.js voor elk beeld geroepen: u zijn de uniforms van de film, doek is het canvas, W en H de maat ervan in beeldpunten */
  return function glas(u, doek, W, H) {
    const nu = performance.now(), dt = Math.min(.05, (nu - vorig) / 1000 || .016); vorig = nu;
    const aan = +getComputedStyle(laag).opacity * (woorden.closest(".vliegt,.welkom") ? +getComputedStyle(woorden).opacity : 1); u.uGlasV.value.z = aan; if (aan < .003) return false;
    const [x0, y0, b, h] = rust(), c = doek.getBoundingClientRect(), k = W / c.width, X = x => (x - c.left) * k, Y = y => H - (y - c.top) * k;
    /* trekken: hoe verder, hoe stugger */
    const ver = Math.hypot(hand.dx, hand.dy), rek = ver ? REK * (1 - 1 / (ver / 144 + 1)) / ver : 0;
    const mx = tx.stap(hand.neer ? hand.dx * rek : 0, dt), my = ty.stap(hand.neer ? hand.dy * rek : 0, dt), d = druk.stap(hand.neer ? 1 : 0, dt), v = dik.stap(hand.in ? 1 : 0, dt);
    vx.stap(hand.x, dt); vy.stap(hand.y, dt);
    const sx = 1 - d * .022 + Math.abs(mx) / b * .5 - Math.abs(my) / b * .2, sy = 1 - d * .022 + Math.abs(my) / h * .3 - Math.abs(mx) / h * .1;
    const cx = x0 + b / 2 + mx, cy = y0 + h / 2 + my;
    /* op weg naar de oefening groeit het glas uit tot voorbij de rand van het scherm */
    const o = uit(), naar = (a, z) => a + (z - a) * o, RAND = 89;
    if (o) druk.zet(d * (1 - o));
    /* de woorden en de avatar gaan mee, de avatar iets meer: zo ligt hij boven het glas */
    const kx = rustig ? 0 : v * Math.max(-1, Math.min(1, (vx.x - cx) / b * 2)), ky = rustig ? 0 : v * Math.max(-1, Math.min(1, (vy.x - cy) / h * 2));
    doos.style.transform = `translate(${mx.toFixed(2)}px,${my.toFixed(2)}px) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
    doos.style.setProperty("--kx", kx.toFixed(3)); doos.style.setProperty("--ky", ky.toFixed(3));
    golf.t += dt;
    const [av, diep] = kleuren(), kleur = lineair(av), basis = lineair(diep);
    u.uGlas.value.set(X(naar(cx, innerWidth / 2)), Y(naar(cy, innerHeight / 2)), naar(b / 2 * sx, innerWidth / 2 + RAND) * k, naar(h / 2 * sy, innerHeight / 2 + RAND) * k); { const rond = Math.min(h / 2, parseFloat(getComputedStyle(blok).borderTopLeftRadius) || 34); u.uGlasV.value.x = naar(rond, 34) * k; } /* de hoek van het blok in home.css */ u.uGlasV.value.y = k;
    u.uVinger.value.set(X(vx.x), Y(vy.x), rustig ? 0 : v, d);
    u.uGolf.value.set(X(golf.x), Y(golf.y), golf.t, rustig ? 0 : Math.exp(-golf.t * 2.4) * Math.min(1, golf.t * 12));
    { const wie = blok.querySelector(".wie"), licht = { ochtend: 1, middag: 1 }[document.documentElement.dataset.moment] || 0; u.uVorm.value.set(rustig ? 2 : 1, neutraal * (1 - o), licht, wie.offsetWidth * .1); } /* de ring is even breed als die van de avatar */
    u.uAv.value.set(...kleur); u.uDiep.value.set(...basis);
    L.forEach((l, i) => {
      if (!rustig) {
        if ((l.wacht -= dt) < 0) anders(l); if ((l.wachtUit -= dt) < 0) omweg(l);
        l.v += (l.dv - l.v) * Math.min(1, dt * 1.3); l.s += l.v * dt * (900 / (b + h)); l.uit += (l.uitDoel - l.uit) * Math.min(1, dt * 1.9); l.h += (l.hDoel - l.h) * Math.min(1, dt * 2.6);
      } else l.h = .6;
      const [px, py, nx, ny] = opRand(l.s, b, h), bibber = rustig ? 0 : 1;
      let x = x0 + mx + px + nx * l.uit + Math.sin(nu * .0013 + i * 2.1) * 5 * bibber, y = y0 + my + py + ny * l.uit + Math.cos(nu * .0017 + i * 1.3) * 5 * bibber;
      const trek = v * .22; x += (vx.x - x) * trek; y += (vy.x - y) * trek; // nieuwsgierig naar de vinger
      l.x += (x - l.x) * (l.x ? Math.min(1, dt * 7) : 1); l.y += (y - l.y) * (l.y ? Math.min(1, dt * 7) : 1);
      u.uLicht.value[i].set(X(l.x), Y(l.y), l.h * Math.min(1, (b + h) / 900) * (1 + (rustig ? 0 : .18 * Math.sin(nu * .006 + i * 9) * Math.sin(nu * .0023 + i * 4))), l.warm);
    });
    return hand.in || !tx.rust || !ty.rust || golf.t < 1.6 || o > 0; // dan mag het bos even vlotter
  };
}
