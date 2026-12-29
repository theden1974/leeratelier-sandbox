/* Twee vlinders en een roodborstje. Ze wonen bij de thema's (thuis: maten van het raam) en vliegen heel soms over het scherm (buiten: maten van het scherm).
   Ze leven uit zichzelf, wijken voor tekst en knoppen. */
const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), toeval = (a, b) => a + Math.random() * (b - a);

export function maakDieren({ raam, wei, lucht, bos, rustig, verberg }) {
  let W, th; const breed = () => W > 720;
  const meet = () => { W = innerWidth; th = wei.getBoundingClientRect().height; };
  addEventListener("resize", meet); new ResizeObserver(meet).observe(raam); meet();

  const vlinders = [0, 1].map(i => {
    const e = document.createElement("div"); e.className = "vl";
    e.innerHTML = `<img class="links" src="beeld/v${i}.webp" alt=""><img class="rechts" src="beeld/v${i}.webp" alt=""><img class="lijf" src="beeld/lijf.webp" alt="">`; wei.append(e);
    return { e, links: e.children[0], rechts: e.children[1], x: (.66 + i * .2) * innerWidth, y: toeval(110, 230), vx: 0, vy: 0, maat: .56 + i * .18, fase: i * 2.3, slag: i * 2.3, dx: 0, dy: 0, tot: 0, buiten: false };
  });
  const vogel = { e: document.createElement("div"), x: innerWidth + 90, y: 150, vx: 0, vy: 0, beeld: 0, tot: 14, onderweg: false, p: 0, kant: 1, basis: 0, buiten: false };
  vogel.e.id = "vogel"; wei.append(vogel.e);

  let tijd = 0, vrij = [], kijkt = false, volgende = 0;
  const vrijMeet = () => { vrij = [...document.querySelectorAll("[data-vrij]:not(.keus)")].map(e => e.getBoundingClientRect()).filter(r => r.width && r.height > 4 && r.bottom > 0 && r.top < innerHeight); };
  const kijk = aan => { if (aan && !kijkt) volgende = Math.max(volgende, tijd + toeval(3, 6)); kijkt = aan; };
  raam.addEventListener("pointermove", e => kijk(!e.target.closest("button")), { passive: true });
  raam.addEventListener("pointerleave", () => kijk(false));
  document.addEventListener("pointerdown", e => { if (!raam.contains(e.target)) kijk(false); });

  /* sporadisch naar buiten: hooguit een tegelijk, en daarna een tijdje niet */
  const ontsnap = t => {
    if (!kijkt || t < volgende || [...vlinders, vogel].some(v => v.buiten)) return;
    const metVogel = Math.random() < .3 && vogel.onderweg && vogel.x > 40 && vogel.x < W - 40;
    const v = metVogel ? vogel : vlinders[Math.floor(Math.random() * vlinders.length)], r = wei.getBoundingClientRect();
    v.x += r.left; v.y += r.top; v.buiten = true; v.wx = toeval(.72, .92); v.t0 = t;
    if (metVogel) { v.vy = -170; v.vx = (v.x < W / 2 ? 60 : -60) * (Math.random() < .35 ? -1 : 1); } else v.vy = -30;
    lucht.append(v.e); volgende = t + toeval(35, 60);
  };
  const terug = v => { v.buiten = false; wei.append(v.e); v.x = W + 70; v.y = th * .4; v.vx = v.vy = 0; v.tot = v === vogel ? tijd + 30 : 0; if (v === vogel) v.onderweg = false; };
  const wijk = (v, marge, kracht, dt) => {
    for (const r of vrij) {
      let dx = v.x - klem(v.x, r.left, r.right), dy = v.y - klem(v.y, r.top, r.bottom), a = Math.hypot(dx, dy);
      if (a > marge) continue;
      if (a < 1) { dx = v.x > (r.left + r.right) / 2 ? 1 : -1; dy = 0; a = 1.2; }
      const q = (1 - a / marge * .8) * kracht * dt; v.vx += dx / a * q; v.vy += dy / a * q;
    }
  };

  const vlinder = (v, t, dt) => {
    if (v.buiten) {
      if (t - v.t0 > 9) v.wx = 1.35;
      v.vx += ((W * v.wx - v.x) * .16 + Math.sin(t * .9 + v.fase) * 26) * dt; v.vy += (-62 + Math.cos(t * 1.1 + v.fase) * 24) * dt; wijk(v, 90, 900, dt);
      if (v.y < -60 || v.x < -80 || v.x > W + 80 || t - v.t0 > 30) return terug(v);
    } else {
      if (t > v.tot) { v.tot = t + toeval(9, 16); v.dx = (breed() ? toeval(.10, .92) : toeval(.60, .92)) * W; v.dy = (breed() ? toeval(.52, .84) : toeval(.24, .84)) * th; }
      v.vx += (klem((v.dx - v.x) * .10, -16, 16) + Math.sin(t * .5 + v.fase * 5) * 7) * dt; v.vy += (klem((v.dy - v.y) * .16, -12, 12) + Math.cos(t * .7 + v.fase * 3) * 8) * dt;
    }
    const rem = Math.exp(-dt * (v.buiten ? .62 : .7)); v.vx *= rem; v.vy *= rem; v.x += v.vx * dt; v.y += v.vy * dt;
    const klapt = klem((.5 + .5 * Math.sin(t * .55 + v.fase) - .42) * 5); v.slag += dt * (3.2 + klapt * 5.5); // afwisselend klappen en zweven
    const vleugel = 1 - (.5 - .5 * Math.cos(v.slag)) * (.16 + .58 * klapt);
    v.rechts.style.transform = `scaleX(${vleugel.toFixed(3)})`; v.links.style.transform = `scaleX(${(-vleugel).toFixed(3)})`;
    const maat = v.maat * (breed() ? 1 : .86) * (v.buiten ? Math.min(1.7, 1 + (t - v.t0) * .28) : 1);
    v.e.style.transform = `translate(${v.x.toFixed(1)}px,${v.y.toFixed(1)}px) rotate(${klem(v.vx * .9, -34, 34).toFixed(1)}deg) scale(${maat.toFixed(3)})`;
  };

  /* het roodborstje vliegt af en toe door het raam: op breed van kant tot kant, op de telefoon in een boog */
  const roodborst = (t, dt) => {
    const v = vogel;
    if (v.buiten) {
      v.vx += (W * v.wx - v.x) * .3 * dt; v.vy += (-70 - v.vy * .3) * dt; wijk(v, 90, 1500, dt); v.x += v.vx * dt; v.y += v.vy * dt;
      if (v.y < -80 || v.x < -90 || v.x > W + 90 || t - v.t0 > 12) terug(v);
    } else if (t > v.tot) {
      if (!v.onderweg) { v.onderweg = true; v.p = 0; v.kant = breed() && Math.random() < .5 ? 1 : -1; v.basis = th * (breed() ? toeval(.56, .72) : toeval(.30, .70)); v.x = v.kant > 0 ? -70 : W + 70; }
      v.p += dt / (breed() ? 15 : 11); const was = v.x;
      v.x = breed() ? (v.kant > 0 ? -70 + v.p * (W + 140) : W + 70 - v.p * (W + 140)) : W + 70 - Math.sin(v.p * Math.PI) * W * .48;
      v.vx = (v.x - was) / Math.max(dt, .001); v.y = v.basis + Math.sin(v.p * 7) * th * .07;
      if (v.p >= 1) { v.onderweg = false; v.vx = 0; v.tot = t + toeval(30, 55); }
    }
    v.beeld = (v.beeld + dt * 18) % 30; const f = Math.floor(v.beeld);
    v.e.style.backgroundPosition = `${(f % 6) * 20}% ${Math.floor(f / 6) * 25}%`;
    if (Math.abs(v.vx) > 8) v.kant = v.vx < 0 ? -1 : 1;
    const maat = (breed() ? .84 : .62) * (v.buiten ? Math.min(1.8, 1 + (t - v.t0) * .5) : 1);
    v.e.style.transform = `translate(${(v.x - 48).toFixed(1)}px,${(v.y - 43).toFixed(1)}px) scale(${(v.kant * maat).toFixed(3)},${maat.toFixed(3)})`;
  };

  let vorig = 0, tel = 0;
  const beeldje = nu => {
    requestAnimationFrame(beeldje);
    const dt = Math.min((nu - vorig) / 1000, .05); vorig = nu; tijd += dt;
    wei.style.opacity = lucht.style.opacity = verberg() ? 0 : 1;
    if (bos && document.documentElement.dataset.moment !== bos.naam) document.documentElement.dataset.moment = bos.naam;
    if (tel++ % 6 === 0) vrijMeet();
    if (!rustig) { ontsnap(tijd); for (const v of vlinders) vlinder(v, tijd, dt); roodborst(tijd, dt); }
  };
  requestAnimationFrame(beeldje);
}
