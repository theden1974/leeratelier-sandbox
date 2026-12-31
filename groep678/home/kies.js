/* Je avatar kiezen. Vier avatars in een ring van wit glas, tussen de bloemen op een open plek in hetzelfde bos.
   Diepte: elke schijf heeft een echte plek in de ruimte. Bloemen die dichterbij staan komen ervoor, de rest blijft erachter. De ring heeft dikte, het glas ligt dieper, het hoofd komt naar voren.
   Er staat geen schaduw en geen donker vlak over het bos: het glas voegt alleen licht en kleur toe.
   De avatars leven: ze ademen, kijken mee en knipperen, en laten bij aanwijzen hun eigen filmpje zien (schijf.js). */
import { AVATARS as AVATAR, klaarVoor, GEZICHT, gezichtVan, houding, duurVan, filmNu } from "./schijf.js";
let THREE = null, maakBos = null, STUK = null;
try { THREE = await import("./lib/three.min.js"); ({ maakSleutel: maakBos, STUK } = await import("./sleutel.js")); } catch (e) { console.warn("bos", e); } // zonder WebGL: gewone cirkels (kies.html)

const mee = new URLSearchParams(location.search), PROFIEL = "philearn-sandbox678-profiel";
/* kiezen doe je een keer; daarna pas je hem aan bij instellingen. (De werkbank toont dit scherm altijd: wb) */
if (!mee.has("wb")) try { if (AVATAR[JSON.parse(localStorage.getItem(PROFIEL))?.avatar]) location.replace("index.html" + location.search + location.hash); } catch (e) { /* nog niets gekozen */ }
const $ = s => document.querySelector(s), main = $("main"), rustig = matchMedia("(prefers-reduced-motion:reduce)").matches;
const kleur = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), tussen = (a, b) => a + Math.random() * (b - a), klem = (x, m = 1) => Math.max(-m, Math.min(m, x));
const veer = (w, z) => { let x = 0, v = 0; return { get x() { return x; }, stap(doel, dt) { for (let n = Math.ceil(dt / .008), h = dt / n; n--;) { v += (w * w * (doel - x) - 2 * z * w * v) * h; x += v * h; } return x; } }; };

$("#avs").innerHTML = Object.entries(AVATAR).map(([id, a]) => `<button type="button" class="av" data-av="${id}" aria-label="${a.naam}" style="--k:${a.diep}"><span><i style="background-position:${a.vak / 3 * 100}% 100%"></i></span></button>`).join("");
const A = [...document.querySelectorAll(".av")].map((e, i) => ({ e, id: e.dataset.av, ...AVATAR[e.dataset.av], licht: kleur(AVATAR[e.dataset.av].licht), diep: kleur(AVATAR[e.dataset.av].diep), voor: veer(9, .55), druk: veer(18, .5), kx: veer(6.5, .6), ky: veer(6.5, .6), aan: false, muis: false, neer: false, f: i * 1.9, g: 9, k: 9, straks: tussen(1.5, 4) + i }));
const FILMS = A.flatMap((a, i) => a.film ? [i] : []); // wie een filmpje heeft
const muis = { x: innerWidth / 2, y: innerHeight / 2, er: false }, golf = { x: 0, y: 0, t: 9 };
let gekozen = null, t0 = 0;
addEventListener("pointermove", e => { muis.x = e.clientX; muis.y = e.clientY; muis.er = e.pointerType !== "touch"; if (muis.er) $("#bos").dispatchEvent(new PointerEvent("pointermove", { clientX: e.clientX, clientY: e.clientY })); }, { passive: true });
document.documentElement.addEventListener("pointerleave", () => { muis.er = false; });
const leef = a => { if (a.g > duurVan(a.id)) a.g = 0; };
for (const a of A) {
  a.e.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") { a.aan = a.muis = true; leef(a); } });
  a.e.addEventListener("pointerleave", () => { a.aan = a.muis = a.neer = false; });
  a.e.addEventListener("pointerdown", e => { a.neer = true; golf.x = e.clientX; golf.y = e.clientY; golf.t = 0; });
  for (const w of ["pointerup", "pointercancel"]) a.e.addEventListener(w, () => { a.neer = false; });
  a.e.addEventListener("focus", () => { if (a.e.matches(":focus-visible")) { a.aan = true; leef(a); } }); a.e.addEventListener("blur", () => { a.aan = false; });
  a.e.addEventListener("click", () => kies(a));
}

/* ---- de open plek ---- */
/* waar de horizon in beeld komt: net onder het gezicht van de onderste avatars, zodat bloemen alleen de onderkant van de ring raken */
let randNu = 0; const meetRand = () => { randNu = Math.max(...A.map(a => { let y = a.e.offsetHeight * .92; for (let o = a.e; o; o = o.offsetParent) y += o.offsetTop; return y; })) / innerHeight; }, rand = () => randNu || (meetRand(), randNu); addEventListener("resize", meetRand);
const breedNu = () => innerWidth / innerHeight > 1.25, RUST = { oog: b => [0, 1.30, 6.7], doel: b => [0, 1.30 + 17 * Math.tan(Math.atan((2 * rand() - 1) * Math.tan(RUST.hoek(b) * Math.PI / 360))), -10.3], hoek: b => b ? 42 : 58 };
/* een bloem of een pol gras is echte geometrie: 1 hoog, voet op nul. deel: 0 steel en blad, 1 bloemblad, 2 hart; langs: van voet tot punt */
function vorm() {
  const P = [], N = [], D = [], I = [];
  const punt = (p, n, d, l, b = 0) => { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); D.push(d, l, b); return P.length / 3 - 1; };
  return {
    lint(n, plaats, deel, m = 1) { // een blad: n stukken lang, m banen aan elke kant van de nerf
      const rij = 2 * m + 1, b = P.length / 3, V = []; for (let i = 0; i <= n; i++) for (let j = 0; j < rij; j++) V.push(plaats(i / n, j / m - 1));
      const op = (i, j) => V[Math.max(0, Math.min(n, i)) * rij + Math.max(0, Math.min(rij - 1, j))];
      for (let i = 0; i <= n; i++) for (let j = 0; j < rij; j++) { const n_ = op(i + 1, j).clone().sub(op(i - 1, j)).cross(op(Math.min(i, n - 1), j + 1).clone().sub(op(Math.min(i, n - 1), j - 1))).normalize().negate(); punt(op(i, j), n_, deel, i / n, j / m - 1); }
      for (let i = 0; i < n; i++) for (let j = 0; j < rij - 1; j++) { const a = b + i * rij + j; I.push(a, a + rij, a + 1, a + 1, a + rij, a + rij + 1); }
    },
    klaar() { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("aDeel", new THREE.Float32BufferAttribute(D, 3)); g.setIndex(I); return g; }
  };
}
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
function bloem({ n, lang, wijd, kom, punt = .55, hart = .3, kop = .13, lagen = 1, kantel = .85 }) {
  const g = vorm(), draai = new THREE.Matrix4().makeRotationX(kantel), zet = p => p.multiplyScalar(kop).applyMatrix4(draai).add(v3(0, .97, 0));
  for (let q = 0; q < 3; q++) { const a = q * 2.094; g.lint(4, (t, s) => v3(Math.cos(a) * s * .009 + Math.sin(t * 3) * .02, t * .97, Math.sin(a) * s * .009), 0); }
  for (const [y, a] of [[.18, .5], [.36, 3.4], [.5, 5.2]]) g.lint(3, (t, s) => { const u = t * .22, b = Math.sin(t * 2.7 + .2) * .022 * s; return v3(Math.cos(a) * u - Math.sin(a) * b, y + u * .75 - t * t * .06, Math.sin(a) * u + Math.cos(a) * b); }, 0);
  for (let l = 0; l < lagen; l++) for (let i = 0; i < n; i++) { const a = (i + l * .5) / n * 6.2832, L = lang * (1 - l * .22);
    g.lint(4, (t, s) => { const r = hart * .7 + t * L, b = s * wijd * Math.pow(Math.sin(Math.min(1, t * (1 - punt * .3) + .1) * 2.75), .8), y = kom * t * t + l * .12 - Math.abs(s) * Math.abs(s) * -.05 * (1 + kom) - (1 - t) * .02; return zet(v3(Math.cos(a) * r - Math.sin(a) * b, y, Math.sin(a) * r + Math.cos(a) * b)); }, 1); }
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.2832, c = a + .898; g.lint(2, (t, s) => { const h = a + (c - a) * (s * .5 + .5), r = hart * (1 - t); return zet(v3(Math.cos(h) * r, .04 + .24 * hart * 2 * Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t))), Math.sin(h) * r)); }, 2); }
  return g.klaar();
}
function aar() { // een blauwe aar, voor de hoogte tussen de ronde bloemen
  const g = vorm(); g.lint(4, (t, s) => v3(s * .009, t * .98, 0), 0); g.lint(4, (t, s) => v3(0, t * .98, s * .009), 0);
  for (let i = 0; i < 26; i++) { const a = i * 2.4, y = .50 + i / 26 * .5, r = .062 * (1.15 - i / 30); g.lint(2, (t, s) => { const b = s * .020 * Math.sin(t * 2.4 + .5); return v3(Math.cos(a) * t * r - Math.sin(a) * b, y + t * .045, Math.sin(a) * t * r + Math.cos(a) * b); }, 1); }
  return g.klaar();
}
function pol(rr) { const g = vorm(); for (let i = 0; i < 10; i++) { const a = rr(0, 6.28), x = rr(-.2, .2), z = rr(-.2, .2), h = rr(.55, 1), over = rr(.08, .42), b = rr(.010, .019);
  g.lint(4, (t, s) => { const u = over * t * t; return v3(x + Math.cos(a) * u - Math.sin(a) * b * s * (1 - t * t * .96), t * h * (1 - over * .25 * t), z + Math.sin(a) * u + Math.cos(a) * b * s * (1 - t * t * .96)); }, 0); } return g.klaar(); }

const PLANT_V = () => `
attribute vec3 aDeel, aTint, aHart; attribute float aFase;
${STUK.WIND}
varying vec3 vW, vN, vTint, vHart, vDeel; varying float vH;
void main(){
  mat4 m = modelMatrix * instanceMatrix; vec4 w = m * vec4(position, 1.0); vec3 voet = m[3].xyz; float h = clamp(position.y, 0.0, 1.0); h *= h;
  w.xz += (wind(voet) * 0.8 + uRust * 0.018 * vec2(sin(uT * 1.7 + aFase), cos(uT * 1.3 + aFase))) * h * length(m[1].xyz);
  vW = w.xyz; vN = normalize(mat3(m) * normal); vTint = aTint; vHart = aHart; vDeel = aDeel; vH = position.y; gl_Position = projectionMatrix * viewMatrix * w;
}`;
const PLANT_F = () => `
precision highp float;
${STUK.LICHT}
varying vec3 vW, vN, vTint, vHart, vDeel; varying float vH;
void main(){
  vec3 V = normalize(cameraPosition - vW), n = normalize(vN); if (dot(n, V) < 0.0) n = -n;
  float blad = step(0.5, vDeel.x) * step(vDeel.x, 1.5), hart = step(1.5, vDeel.x), nerf = vDeel.z, l = vDeel.y;
  vec3 groen = mix(vHart, vTint, 1.0 - blad - hart) ;
  vec3 alb = blad > 0.5 ? vTint * mix(0.62, 1.08, smoothstep(0.0, 0.75, l)) * (1.0 - 0.10 * (0.5 + 0.5 * cos(nerf * 15.0)) * (1.0 - l)) : hart > 0.5 ? mix(vec3(0.95, 0.50, 0.05), vec3(0.55, 0.22, 0.03), smoothstep(0.35, 0.0, l) * 0.8) : vHart * (0.80 + 0.35 * l);
  float tegen = pow(max(dot(-V, uZon), 0.0), 2.0), voor = dot(n, uZon) * 0.5 + 0.5, door = max(dot(-n, uZon), 0.0) * 0.55 + tegen * 0.55;
  vec3 c = alb * (uZonK * (voor * voor * 0.26 + 0.03) + mix(uKaats, uHemel, n.y * 0.5 + 0.5) * 0.52);
  c += alb * mix(vec3(1.05, 1.12, 0.50), vec3(1.0), blad) * uZonK * door * mix(0.34, 0.24, blad);
  c *= mix(0.62, 1.0, smoothstep(0.0, 0.55, vH)); // onder in het gras komt minder licht: dat is de plant zelf, geen vlak eroverheen
  c = nevel(c, vW);
  ${STUK.UIT}
}`;
const GRAS = [[.13, .30, .050], [.19, .37, .055], [.09, .24, .055], [.29, .40, .075]], WIT = [.92, .90, .84], PLEK = {
  bomen: [{ x: -12.5, z: -13, v: 2, s: .95 }, { x: 14.5, z: -19, v: 0, s: 1.05 }, { x: -25, z: -36, v: 1, s: 1.1 }, { x: 6, z: -50, v: 4, s: 1 }, { x: -8, z: -56, v: 0, s: 1 }, { x: 30, z: -46, v: 2, s: 1.1 }],
  hoek: b => RUST.hoek(b), hemel: 1.15, kaats: 1.6,
  /* de camera draait om de avatars: zij blijven op hun plek, de bloemen vooraan en het bos achteraan schuiven elk een kant op */
  blik(cam, t, kijk, breed, zw) { const o = new THREE.Vector3(...RUST.oog(breed)), d = new THREE.Vector3(...RUST.doel(breed)).sub(o).normalize().multiplyScalar(2).add(o), m = breed ? .62 : .36;
    cam.position.set(o.x + Math.sin(t * .21) * .07 * zw + kijk.x * m, o.y + Math.sin(t * .17) * .02 * zw - kijk.y * .16, o.z); cam.lookAt(d); },
  plant({ scene, U, hoogte, klein, rr, R, kies }) {
    const O = new THREE.Object3D(), mat = new THREE.ShaderMaterial({ vertexShader: PLANT_V(), fragmentShader: PLANT_F(), side: THREE.DoubleSide, uniforms: { ...U } });
    const zaai = (geo, lijst) => { const m = new THREE.InstancedMesh(geo, mat, lijst.length), ti = [], ha = [], fa = []; lijst.forEach((p, i) => { O.position.set(p.x, hoogte(p.x, p.z) - .02, p.z); O.rotation.set(rr(-.08, .08), p.draai ?? rr(-.75, .75), rr(-.08, .08)); O.scale.set(p.s * (p.dik || 1), p.s, p.s * (p.dik || 1)); O.updateMatrix(); m.setMatrixAt(i, O.matrix); const k = rr(.88, 1.1); ti.push(...p.tint.map(v => Math.min(1, v * k))); ha.push(...(p.groen || kies(GRAS))); fa.push(R() * 6.28); });
      for (const [n, a, q] of [["aTint", ti, 3], ["aHart", ha, 3], ["aFase", fa, 1]]) geo.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(a), q)); m.frustumCulled = false; scene.add(m); };
    /* zaaien in een waaier voor het oog, in drijvende plekken per soort, zoals in een weide */
    const plaats = (van, tot, macht) => { const d = van + Math.pow(R(), macht) * (tot - van), w = d * .82 + .5; return { x: rr(-w, w), z: 6.7 - d, d }; };
    const S = [
      { geo: bloem({ n: 14, lang: .78, wijd: .15, kom: .10, hart: .30, kop: .062 }), kl: [WIT, WIT, WIT, [.92, .62, .74]], h: [.38, .72], f: [.9, 0] },
      { geo: bloem({ n: 8, lang: .82, wijd: .34, kom: .22, hart: .20, kop: .074 }), kl: [[.86, .22, .50], [.90, .42, .66], [.55, .24, .78], WIT], h: [.48, .86], f: [.6, 2.1] },
      { geo: bloem({ n: 5, lang: .80, wijd: .56, kom: .55, hart: .20, kop: .060 }), kl: [[.98, .70, .06], [.98, .70, .06], [.96, .36, .16]], h: [.34, .64], f: [.75, 4.0] },
      { geo: aar(), kl: [[.26, .24, .86], [.42, .26, .84]], h: [.55, .92], f: [.5, 5.6] }
    ], lijst = S.map(() => []);
    for (let i = 0, n = klein ? 1000 : 2100; i < n; i++) { const p = plaats(1.25, 17, 1.25); let b = 0, m = -9; S.forEach((s, k) => { const w = Math.sin(p.x * s.f[0] * 1.3 + s.f[1]) + Math.cos(p.z * s.f[0] * 1.1 + s.f[1] * 2) * .8 + rr(-1.1, 1.1); if (w > m) { m = w; b = k; } });
      const s = S[b]; lijst[b].push({ ...p, s: rr(...s.h) * (p.d < 1.7 ? .86 : 1), tint: kies(s.kl) }); const q = lijst[b].at(-1); if (q.d < 3.6) q.s = Math.min(q.s, (1.30 - hoogte(q.x, q.z)) / 1.04); } // voor de avatars blijft een bloem onder het gezicht
    S.forEach((s, k) => zaai(s.geo, lijst[k]));
    zaai(pol(rr), Array.from({ length: klein ? 2600 : 5600 }, () => { const p = plaats(.85, 18, 1.35), g = kies(GRAS); return { ...p, s: rr(.30, .66), dik: 1 + p.d * .07, draai: R() * 6.28, tint: g, groen: g }; }));
  }
};

/* ---- de film: scherpte op de avatars, de schijven in de ruimte, en bloemen die ervoor staan ---- */
const FILM = laag => `
precision highp float;
uniform float uP3; uniform sampler2D uBeeld, uZacht, uStraal, uGloedA, uGloedB, uBos, uVoor, uAtlas${FILMS.map((_, k) => ", uFilm" + k).join("")}; uniform vec4 uFv[4], uFa[4]; uniform vec2 uMaat; uniform float uT, uBelicht, uVol, uGloed;
uniform vec3 uLift, uMaal, uZonN; uniform vec2 uZonS;
uniform vec4 uS[4], uSk[4], uSl[4], uSd[4], uSb[4], uOgen[8], uHm[4], uMd[8], uGez[4], uGolf, uLicht[5]; uniform vec3 uAv; uniform float uLaag[4], uLod[4], uSluiter, uPx, uScherp, uKern;
${STUK.RUIS}
${GEZICHT}
varying vec2 vUv;
const float RING = 0.80;                                                   // waar de ring ophoudt en het glas begint; de schijf is 1
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
vec3 slin(vec3 c){ return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
vec3 senc(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
vec3 screen(vec3 a, vec3 b){ return 1.0 - (1.0 - clamp(a, 0.0, 1.0)) * (1.0 - clamp(b, 0.0, 1.0)); }
vec3 toon(vec3 c, vec2 uv){                                                // van licht naar scherm
  vec2 e = uv * uMaat; for (int i = 0; i < 5; i++) { vec4 L = uLicht[i]; vec2 v = (e - L.xy) / uPx; float r2 = dot(v, v); if (r2 > 90000.0) continue; vec3 k = mix(uAv * uAv, uZonN, L.w); c += (c * 2.4 * exp(-r2 / 5200.0) + (exp(-r2 / 7.0) * 2.6 + exp(-r2 / 130.0) * 0.34) * uKern) * k * L.z; }
  c += texture2D(uStraal, uv).rgb * 0.22 + (texture2D(uGloedA, uv).rgb + texture2D(uGloedB, uv).rgb * 1.3) * uGloed * 0.45;
  c = aces(c * uBelicht * uSluiter); c = mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, uVol * 1.06);
  c = c * uMaal + uLift * (1.0 - c); c = pow(max(c, 0.0), vec3(1.0 / 2.2)); return mix(c, c * c * (3.0 - 2.0 * c), 0.16);
}
float vaag(float a){ if (a > 150.0) return 1.2 * uPx; float k = 1.0 / max(a, 0.3) - 1.0 / uScherp; return min(k < 0.0 ? -k * 17.0 : k * 24.0, 13.0) * uPx; } // hoe ver uit de scherpte, in beeldpunten
// de bloemen die dichterbij staan dan de schijf: een eigen, gelijke spreiding, met alleen de kleur van de bloem zelf. voor: hoeveel ervan
void ervoor(vec2 uv, float ver, out vec3 voorK, out float voor){
  vec4 s = texture2D(uBeeld, uv); float cv = max(vaag(ver * 0.7), 1.5), vt = s.a < ver ? 1.0 : 0.0, va = 1.0; vec3 vk = min(s.rgb, 9.0) * vt;
  for (int i = 0; i < 20; i++) { float r = sqrt((float(i) + 0.7) / 20.0) * cv, h = float(i) * 2.39996 + 1.0; vec4 p = texture2D(uBeeld, uv + vec2(cos(h), sin(h)) * r / uMaat); va += 1.0; if (p.a < ver) { vk += min(p.rgb, 9.0); vt += 1.0; } }
  voor = smoothstep(0.08, 0.92, vt / va); voorK = vk / max(vt, 1e-3);
}
// scherptediepte: elk punt dat onscherp is spreidt zich over zijn buren
vec3 scherpte(vec2 uv){
  vec4 s = texture2D(uBeeld, uv); float c0 = vaag(s.a), t = 1.0 / (1.0 + c0 * c0 * 0.045), R = 13.0 * uPx; vec3 kl = min(s.rgb, 9.0), a = kl * t;
  for (int i = 0; i < 40; i++) { float r = sqrt((float(i) + 0.5) / 40.0) * R, h = float(i) * 2.39996; vec2 q = uv + vec2(cos(h), sin(h)) * r / uMaat; vec4 p = texture2D(uBeeld, q);
    float c = vaag(p.a); if (p.a > s.a) c = min(c, c0 * 1.5); float w = clamp(c - r + 1.0, 0.0, 1.0) / (1.0 + c * c * 0.045); if (w <= 0.0) continue;
    a += mix(min(p.rgb, 9.0), min(texture2D(uZacht, q).rgb, 9.0), smoothstep(4.0, 10.0, c / uPx) * 0.6) * w; t += w; }
  return a / t;
}
vec4 lees(int i, vec2 p){                                                  // het beeld van de avatar; p van 0 tot 1, van onder
  vec4 b = uSb[i], fi = vec4(0.0); float mate = 0.0;
  if (uFa[i].w > 0.0) { vec4 fv = uFv[i], fa = uFa[i]; vec2 t = (vec2(p.x, (1.0 - p.y) * b.z * 1.5) - fv.xy) / fv.zw; mate = fa.w; if (t.x > 0.004 && t.x < 0.996 && t.y > 0.003 && t.y < 0.997) { vec2 q = (vec2(mod(fa.z, fa.x), floor(fa.z / fa.x)) + t) / fa.xy; q.y = 1.0 - q.y; float fl = max(0.0, uLod[i] - 0.4); ${FILMS.map((n, k) => `if (i == ${n}) fi = textureLod(uFilm${k}, q, fl);`).join(" ")} } }   // het filmpje
  if (mate > 0.999) return fi; if (p.x < 0.004 || p.x > 0.996 || p.y < 0.004 || p.y > 0.996) return vec4(fi.rgb, fi.a * mate);
  float lijn, hp = b.z * 1.5; vec2 s = gezicht(vec2(p.x, (1.0 - p.y) * hp), uOgen[i * 2], uOgen[i * 2 + 1], uHm[i].xy, uMd[i * 2].xyz, uMd[i * 2 + 1].xyz, uHm[i].zw, uGez[i].x, uGez[i].y, lijn); p = vec2(s.x, 1.0 - s.y / hp);
  vec4 t = textureLod(uAtlas, vec2((b.x + p.x) / 4.0, p.y * b.z), max(0.0, uLod[i])); t.rgb = mix(t.rgb, vec3(0.13, 0.075, 0.055), lijn * 0.88); float al = mix(t.a, fi.a, mate); return vec4(mix(t.rgb * t.a, fi.rgb * fi.a, mate) / max(al, 0.001), al);
}
vec3 schijf(int wie, vec3 c, vec2 uv, vec2 f){
  vec2 zon = uZonS;
  vec4 S = uS[wie], K = uSk[wie], L = uSl[wie], D = uSd[wie];
  vec2 q = (f - S.xy) / S.z, k = K.xy; float aa = 1.3 / S.z, kl = length(k);
  if (kl > 1e-3) { vec2 r = k / kl; q += r * dot(q, r) * (1.0 / sqrt(1.0 - kl * kl) - 1.0); } q *= 1.0 - dot(q, k) * 0.10;   // de schijf staat schuin in de ruimte
  float ld = length(q); vec2 n = q / max(ld, 1e-3);
  // de dikte: de ring loopt naar achteren door. Aan de kant waar hij van je af draait zie je zijn zijkant
  float zij = 9.0; for (int j = 1; j < 5; j++) zij = min(zij, length(q + k * 0.30 * float(j) / 4.0) - 1.0);
  float mz = smoothstep(aa, -aa, zij), mv = smoothstep(aa, -aa, ld - 1.0), gat = smoothstep(aa, -aa, ld - RING), ro = clamp((1.0 - ld) / (1.0 - RING), 0.0, 1.0), o = ro * 2.0 - 1.0, zn = dot(n, zon);
  vec3 d = c;
  vec3 bz = toon(texture2D(uZacht, (f - n * S.z * 0.16) / uMaat).rgb, uv); d = mix(d, mix(screen(bz, vec3(0.34)), vec3(1.0), 0.30 + 0.16 * zn), mz);
  // de ring: helder wit glas, bol als een buis; het bos erachter buigt mee en valt aan de rand in kleuren uiteen
  vec2 bu = n * sign(o) * pow(abs(o), 1.3) * S.z * 0.34; vec3 br = vec3(texture2D(uZacht, (f + bu * 1.10) / uMaat).r, texture2D(uZacht, (f + bu) / uMaat).g, texture2D(uZacht, (f + bu * 0.90) / uMaat).b); br = toon(br, uv);
  float bol = sqrt(max(1.0 - o * o, 0.0)); vec3 N = normalize(vec3(-n * o + k * 0.9, bol + 0.15)); float gl = pow(max(dot(N, normalize(vec3(zon * 0.75, 0.75))), 0.0), 22.0), gl2 = pow(max(dot(N, normalize(vec3(-zon * 0.9, 0.45))), 0.0), 9.0);
  vec3 ring = mix(screen(br, vec3(0.30)), vec3(1.0), 0.24 + 0.46 * pow(abs(o), 2.5)); ring = screen(ring, vec3(gl * 0.9 + gl2 * 0.22)); ring = mix(ring, screen(ring, uAv), 0.25 * K.w);
  // binnen: een diepe kom. De wand is wit glas, de bodem ligt een stuk naar achteren en laat het bos in de kleur van de avatar door
  vec2 lb = q + k * 0.42; float bodem = smoothstep(aa * 2.0, -aa * 2.0, length(lb) - RING * 0.93), wt = clamp((ld - length(lb)) * 2.0 + 0.5, 0.0, 1.0);
  vec3 bb = toon(texture2D(uZacht, (S.xy + (f - S.xy) * 0.72) / uMaat).rgb, uv), glas = mix(D.rgb, L.rgb, clamp(0.34 + 0.52 * dot(lb, zon) + 0.16 * lb.y, 0.0, 1.0)); glas = mix(glas, screen(glas, bb * bb), 0.42); glas = screen(glas, L.rgb * 0.30 * exp(-dot(lb, lb) * 2.2));
  vec3 wand = mix(mix(L.rgb, vec3(1.0), 0.45), screen(bb, vec3(0.5)), 0.30) + (dot(n, -zon) * 0.10);
  vec3 bin = mix(wand, glas, bodem);
  d = mix(d, mix(ring, bin, gat), mv);
  // de avatar: het lijf in de kom, het hoofd naar voren, boven de ring uit
  float hg = uSb[wie].w; vec2 p = vec2(q.x / (2.0 * L.w) + 0.5, (q.y + 0.86 + uLaag[wie]) / hg), m = (p - vec2(0.5, 0.66)) * vec2(1.0, 1.1);
  float kop = smoothstep(0.30, 0.62, p.y), neus = exp(-dot(m, m) * 9.0); vec2 w = q - k * (0.08 + 0.21 * kop + 0.13 * neus);
  w.y -= (uGez[wie].w - uGez[wie].z * kop) * 0.006;
  w -= vec2(w.y + 0.1, -w.x * 0.6) * K.z * kop;                          // het hoofd wiegt
  p = vec2(w.x / (2.0 * L.w) + 0.5, (w.y + 0.86 + uLaag[wie]) / hg); p.y -= 0.009 * sin(uT * 1.5 + float(wie) * 1.9) * smoothstep(0.15, 0.6, p.y); // en hij ademt
  vec4 av = lees(wie, p); float rl = clamp(av.a - lees(wie, p + zon * 0.022).a, 0.0, 1.0);
  av.a = smoothstep(0.30, 0.86, av.a) * smoothstep(0.0, 0.025, min(p.x, 1.0 - p.x) + 0.13 * uFa[wie].w) * smoothstep(aa, -aa, ld - mix(RING, 2.6, smoothstep(0.02, 0.45, q.y)));
  d = mix(d, screen(av.rgb, mix(uZonN, vec3(1.0), 0.3) * rl * 0.45), av.a);
  return mix(c, d, D.w);
}
${{
  /* drie lagen: het bos met zijn scherptediepte, de bloemen die voor een avatar staan, en dan de avatars op de scherpte van het scherm */
  bos: "#define BOS", voor: "#define VOOR", net: "" }[laag]}
void main(){
  vec2 uv = vUv, f = vUv * uMaat;
  { vec2 g = (f - uGolf.xy) / uPx; float gl = length(g), w = gl - uGolf.z * 520.0; uv += g / max(gl, 1.0) * sin(w * 0.05) * exp(-w * w / 3025.0) * uGolf.w * 11.0 * uPx / uMaat; }
  int ver = -1, na = -1; float dv = -1.0, dn = 1e5;                          // hooguit twee schijven raken hetzelfde punt: eerst de verste, dan de dichtste
  for (int i = 0; i < 4; i++) { vec2 q = (f - uS[i].xy) / uS[i].z; if (uSd[i].w < 0.01 || (dot(q, q) > 1.30 && (abs(q.x) > 1.2 || q.y < 0.0 || q.y > 1.8))) continue; float m = uS[i].w; if (m > dv) { dv = m; ver = i; } if (m < dn) { dn = m; na = i; } }
#ifdef BOS
  gl_FragColor = vec4(toon(scherpte(uv), uv), 1.0);
#elif defined(VOOR)
  if (na < 0) { gl_FragColor = vec4(0.0); return; } vec3 voorK; float voor; ervoor(uv, dn, voorK, voor); gl_FragColor = vec4(toon(voorK, uv), voor);
#else
  vec3 c = texture2D(uBos, uv).rgb; vec4 bl = texture2D(uVoor, uv);
  if (na >= 0) { if (ver != na) c = schijf(ver, c, uv, f); c = schijf(na, c, uv, f); c = mix(c, bl.rgb, bl.a); }  // en dan de bloemen die er echt voor staan
  if (uP3 > 0.5) c = senc(clamp(mat3(0.8225, 0.0332, 0.0171, 0.1774, 0.9669, 0.0724, 0.0, 0.0, 0.9108) * slin(clamp(c, 0.0, 1.0)), 0.0, 1.0));
  c += (h21(gl_FragCoord.xy) - 0.5) / 255.0; gl_FragColor = vec4(c, 1.0);
#endif
}`;

/* ---- elk beeld ---- */
const L = Array.from({ length: 5 }, (_, i) => ({ bij: i % 4, hoek: tussen(0, 6.28), v: 0, dv: .3, uit: 8, uitD: 8, h: .5, hD: .7, w: tussen(0, 2), warm: i % 2 ? .9 : .5, x: 0, y: 0 }));
const DUUR = 820, vloei = t => t * t * t * (t * (6 * t - 15) + 10), v4 = () => new THREE.Vector4(), rij = (n, f) => ({ value: Array.from({ length: n }, f) });
let vorig = 0, rust = null, U = null;
function stap(nu) {
  const dt = Math.min(.05, (nu - vorig) / 1000 || .016), t = nu / 1000, k = gekozen ? Math.min(1, (nu - t0) / (rustig ? 1 : DUUR)) : 0, open = vloei(k); vorig = nu; golf.t += dt;
  for (const a of A) {
    let x = a.e.offsetWidth / 2, y = a.e.offsetHeight / 2; for (let o = a.e; o; o = o.offsetParent) { x += o.offsetLeft; y += o.offsetTop; }
    const l = rustig ? 0 : 1, kijkt = muis.er && !gekozen; a.x0 = x; a.y0 = y; a.d = a.e.offsetWidth; a.open = a === gekozen ? open : 0;
    a.n = a.voor.stap(a.aan && !gekozen ? 1 : 0, dt); a.p = a.druk.stap(a.neer ? 1 : 0, dt); a.weg = gekozen && a !== gekozen ? Math.min(1, k * 2.4) : 0;
    a.tx = a.kx.stap(l * (kijkt ? klem((muis.x - x) / innerWidth * .35, .11) : 0) + l * Math.sin(t * .5 + a.f) * .025, dt) * (1 - a.open); a.ty = a.ky.stap(l * (kijkt ? klem((y - muis.y) / innerHeight * .3, .09) : 0) + l * Math.sin(t * .37 + a.f * 2) * .02, dt) * (1 - a.open);
    a.zweef = l * Math.sin(t * .8 + a.f * 1.7); a.g += dt; a.k += dt;
    if (!rustig && !gekozen && (a.straks -= dt) < 0) { a.straks = tussen(2.4, 6.5); a.k = 0; } // knippert af en toe vanzelf; het filmpje komt bij aanwijzen
    a.h = houding(a.id, t + a.f, gekozen ? 9 : a.g, a.k); a.wieg = -a.h.hoek; if (a.film && U) { const n = a.speelt && !gekozen && filmNu(a.film.dicht, a.g), w = U.uFa.value[A.indexOf(a)]; if (n) w.set(a.film.dicht.kol, a.film.dicht.rij, n.beeld, n.mate); else w.w = 0; }
  }
  if (gekozen) $("#donker").style.opacity = Math.max(0, (nu - t0 - (rustig ? 0 : 600)) / 300);
}
const zet = (a, x, y, s) => { a.e.style.transform = `translate(${(x - a.x0).toFixed(2)}px,${(y - a.y0).toFixed(2)}px) scale(${s.toFixed(4)})`; };
/* wordt door sleutel.js voor elk beeld geroepen: van de plek in de pagina naar een plek in de ruimte, en met de camera van nu weer terug */
function film(u, doek, W, H, cam) {
  stap(performance.now()); const c = doek.getBoundingClientRect(), px = W / c.width, X = x => (x - c.left) * px, Y = y => H - (y - c.top) * px, dt = 1 / 60, ik = A.find(a => a.aan) || gekozen, breed = breedNu();
  rust.fov = cam.fov; rust.aspect = cam.aspect; rust.position.set(...RUST.oog(breed)); rust.lookAt(...RUST.doel(breed)); rust.updateMatrixWorld(); rust.updateProjectionMatrix();
  const p = new THREE.Vector3(), zicht = +getComputedStyle(main).opacity; u.uPx.value = px;
  A.forEach((a, i) => {
    const D = (breed ? [1.85, 2.05, 1.9, 2.1] : [2.3, 2.2, 1.85, 1.95])[i];
    p.set((a.x0 - c.left) / c.width * 2 - 1, 1 - (a.y0 - c.top) / c.height * 2, .5).unproject(rust).sub(rust.position).normalize().multiplyScalar(D).add(rust.position); p.y += a.zweef * .022 + a.n * .02;
    const nabij = 1 - a.n * .30 + a.p * .10, ver = p.distanceTo(cam.position) * nabij; p.project(cam);
    let x = (p.x * .5 + .5) * c.width + c.left, y = (.5 - p.y * .5) * c.height + c.top, r = a.d / 2 * D / ver * (1 - a.n * .20); // hij komt naar je toe, maar wordt maar een beetje groter
    x += (innerWidth / 2 - x) * a.open; y += (innerHeight / 2 - y) * a.open; const s = r / (a.d / 2); r += (Math.hypot(innerWidth, innerHeight) * .66 - r) * a.open; zet(a, x, y, s);
    u.uS.value[i].set(X(x), Y(y), r * px, ver * (1 - a.open * .8)); u.uSk.value[i].set(a.tx, a.ty, a.wieg, Math.max(0, a.n)); u.uSl.value[i].set(...a.licht, a.maat); u.uSd.value[i].set(...a.diep, zicht * (1 - a.weg)); u.uGez.value[i].set(a.h.knip, a.h.oog, a.h.kin, a.h.hup); u.uSb.value[i].set(a.vak, 0, a.hoog / 768, 2 * a.maat * a.hoog / 512); u.uLod.value[i] = Math.log2(512 / (2 * a.maat * r * px)); a.x = x; a.y = y; a.r = r;
  });
  u.uScherp.value = 2.2; u.uSluiter.value = { ochtend: .62, middag: .86, avond: .56, nacht: .95 }[bos ? bos.naam : "middag"]; u.uGolf.value.set(X(golf.x), Y(golf.y), golf.t, rustig ? 0 : Math.exp(-golf.t * 2.4) * Math.min(1, golf.t * 12));
  const doel = ik ? ik.licht : [1, .93, .8]; u.uAv.value.set(...["x", "y", "z"].map((n, i) => u.uAv.value[n] + (doel[i] - u.uAv.value[n]) * .08));
  L.forEach((l, i) => {
    if (!rustig && (l.w -= dt) < 0) { l.w = tussen(.8, 3.5); l.dv = tussen(-1, 1) * .9; l.uitD = tussen(2, 55); l.hD = Math.random() < .2 ? .1 : tussen(.4, 1); if (Math.random() < .18) l.bij = Math.floor(Math.random() * 4); }
    if (ik && i < 3) l.bij = A.indexOf(ik); l.v += (l.dv - l.v) * .03; l.hoek += l.v * dt; l.uit += (l.uitD - l.uit) * .03; l.h += (l.hD - l.h) * .05;
    const a = A[l.bij], x = a.x + Math.cos(l.hoek) * (a.r + l.uit), y = a.y + Math.sin(l.hoek) * (a.r + l.uit); l.x += (x - l.x) * (l.x ? .07 : 1); l.y += (y - l.y) * (l.y ? .07 : 1); u.uLicht.value[i].set(X(l.x), Y(l.y), l.h * (gekozen ? .2 : .55), l.warm);
  });
  return true;
}
/* van de scherpte van het bos naar die van het scherm: alle maten in beeldpunten k keer zo groot. Elk beeld zet film() ze opnieuw */
function schaal(u, k) { for (const v of u.uS.value) { v.x *= k; v.y *= k; v.z *= k; } u.uPx.value *= k; u.uGolf.value.x *= k; u.uGolf.value.y *= k; u.uLod.value = u.uLod.value.map(l => l - Math.log2(k)); }
const uur = ["ochtend", "middag", "avond", "nacht"].find(m => location.hash.includes(m)), plaat = async src => { const t = await new THREE.TextureLoader().loadAsync(src); t.colorSpace = THREE.NoColorSpace; return t; };
let bos = null;
if (maakBos) try {
  const atlas = await plaat("beeld/avatars-groot.webp"); rust = new THREE.PerspectiveCamera(50, 1, .1, 220);
  const nul = v => ({ value: v }), G = A.map(gezichtVan); U = { uS: rij(4, v4), uSk: rij(4, v4), uSl: rij(4, v4), uSd: rij(4, v4), uSb: rij(4, v4), uLicht: rij(5, v4), uGolf: nul(new THREE.Vector4(0, 0, 9, 0)), uAv: nul(new THREE.Vector3(1, .93, .8)), uLaag: nul(A.map(a => a.laag)), uLod: nul([0, 0, 0, 0]), uOgen: nul(G.flatMap(g => g.ogen.map(o => new THREE.Vector4(...o)))), uHm: nul(G.map(g => new THREE.Vector4(...g.hel, ...g.wang))), uMd: nul(G.flatMap(g => g.mond.map(m => new THREE.Vector4(...m, 0)))), uGez: rij(4, v4), uPx: nul(1), uSluiter: nul(.9), uScherp: nul(2.2), uAtlas: nul(atlas), uFv: nul(A.map(a => new THREE.Vector4(...(a.film?.dicht.vak || [0, 0, 1, 1])))), uFa: nul(A.map(() => new THREE.Vector4(1, 1, 0, 0))), ...Object.fromEntries(FILMS.map((_, k) => ["uFilm" + k, nul(atlas)])) };
  if (!rustig) FILMS.forEach((n, k) => plaat(A[n].film.dicht.src).then(t => { U["uFilm" + k].value = t; A[n].speelt = true; }, () => {})); // de filmpjes komen erachteraan
  bos = maakBos($("#bos"), { kleur: true, plek: { ...PLEK, film: { bos: FILM("bos"), voor: FILM("voor"), net: FILM("net") }, schaal, uniforms: U }, glas: film, vast: mee.has("vast"), ...(uur && { moment: uur }) });
} catch (e) { console.warn("bos", e); }
window.__bos = bos; window.__av = A;
if (bos) { document.body.classList.add("vloeibaar"); bos.start(); } else { const lus = nu => { stap(nu); for (const a of A) { zet(a, a.x0 + (innerWidth / 2 - a.x0) * a.open, a.y0 + a.zweef * 6 + (innerHeight / 2 - a.y0) * a.open, 1 + a.n * .06 - a.p * .05 + a.open * 6); a.e.style.opacity = 1 - a.weg; } requestAnimationFrame(lus); }; requestAnimationFrame(lus); }

function kies(a) {
  if (gekozen) return; gekozen = a; a.e.classList.add("gekozen"); t0 = performance.now(); main.inert = true; $("h1").animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: "forwards" });
  if (!mee.has("wb")) try { localStorage.setItem(PROFIEL, JSON.stringify({ avatar: a.id })); } catch (e) { /* dan vraagt de app het de volgende keer weer */ }
  mee.set("wie", a.id); setTimeout(() => { location.href = "index.html?" + mee + (uur ? "#" + uur : ""); }, rustig ? 60 : 940);
}
await Promise.race([Promise.all([document.fonts.ready, klaarVoor("uil")]), new Promise(k => setTimeout(k, 2500))]);
main.classList.remove("stil");
