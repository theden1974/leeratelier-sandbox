/* De avatar. Eén levende figuur voor alles: heel in de opening, in zijn ring op Home, in de menu's, bij instellingen en op weg naar een oefening.
   Gebruik: <av-schijf class="wie" wie="uil">. De ring en de kom staan in home.css bij .wie. Het kiezen (kies.js) tekent dezelfde avatars in het bos, met de maten, het gezicht en de houding van hier.
   Eén tekenaar (WebGL, buiten beeld) maakt alle figuren; elke av-schijf houdt zijn eigen beeld vast. */

/* vak: plaats in avatars-groot.webp. hoog: hoogte bij 512 breed. maat: halve breedte en laag: hoeveel lager, in stralen.
   heel: de hele avatar in avatars-staand.webp: vak, breedte, hoogte, en hoe het grote portret erop past (maat, x, y). nek: draaipunt van het hoofd in het lijf, en hoe zacht de overgang is.
   gezicht, in beeldpunten van het portret: ogen (midden x, y, halve breedte, halve hoogte, helling; het eerste oog knipoogt), mondhoeken (x, y, hoeveel) en de wang */
export const AVATARS = {
  uil: { naam: "Uil", licht: "#aecbff", diep: "#2f5fb3", vak: 0, hoog: 618, maat: .88, laag: .06, heel: [0, 325, 607, .475, 40.25, -4.65], nek: [160, 168, 34],
    ogen: [[216, 185, 45, 35, 0], [384, 184.5, 34, 36, 0]], mond: [[262, 256, 0], [352, 256, 0]], wang: [205, 250],
    film: { heel: { src: "beeld/uil-film-heel.mp4", n: 72, kol: 1, rij: 2, vak: [-15.02, -22.91, 355.04, 664.26] }, dicht: { src: "beeld/uil-film-dichtbij.webp", n: 61, kol: 11, rij: 6, vak: [-.1097, -.1007, 1.2572, 1.3057] } } },
  otter: { naam: "Otter", licht: "#6ff0e6", diep: "#0f8a96", vak: 1, hoog: 641, maat: .92, laag: .10, heel: [1, 260, 616, .445, .05, -6.32], nek: [100, 160, 26],
    ogen: [[161, 186, 28.5, 26, 0], [329, 165, 31.5, 27, 0]], mond: [[158, 262, 1], [343, 246, .6]], wang: [160, 235],
    film: { heel: { src: "beeld/otter-film-heel.mp4", n: 72, kol: 1, rij: 2, vak: [-26.91, -40.68, 313.81, 691.54] }, dicht: { src: "beeld/otter-film-dichtbij.webp", n: 61, kol: 11, rij: 6, vak: [-.1097, -.1007, 1.2194, 1.3516] } } },
  maker: { naam: "Maker", licht: "#ff9ccd", diep: "#c12f78", vak: 3, hoog: 562, maat: 1, laag: .05, heel: [3, 238, 676, .338, 32.99, 0], nek: [123, 122, 20],
    ogen: [[196, 225.5, 31, 17, 0], [306, 205, 27, 18, -.15]], mond: [[220, 303, 1], [311, 282, .7]], wang: [185, 268],
    /* haar filmpjes (Grok, losgesneden met proef/snij.py): beelden, kolommen, rijen, en het vak op het lijf (heel) of op het portret (dichtbij, in breedten) */
    film: { heel: { src: "beeld/maker-film-heel.mp4", n: 72, kol: 1, rij: 2, vak: [-27.4, -16.6, 280.6, 446.4] }, dicht: { src: "beeld/maker-film-dichtbij.webp", n: 59, kol: 11, rij: 6, vak: [-.08, -.10, 1.16, 1.197] } } },
  /* de Surfer; de sleutel blijft skater, want die staat in de opslag van de app */
  skater: { naam: "Surfer", licht: "#d3b8ff", diep: "#6b3fa0", vak: 2, hoog: 585, maat: 1, laag: .08, heel: [2, 320, 676, .3397, -2.54, 0], nek: [84, 128, 20],
    ogen: [[234, 270, 26, 16, -.12], [332, 245, 23, 15, -.2]], mond: [[260, 344, .8], [349, 321, 1]], wang: [225, 312],
    film: { heel: { src: "beeld/surfer-film-heel.mp4", n: 73, kol: 1, rij: 2, vak: [-8.29, -16.58, 336.72, 471.92] }, dicht: { src: "beeld/surfer-film-dichtbij.webp", n: 61, kol: 11, rij: 6, vak: [-.0994, -.2007, 1.1005, 1.3414] } } }
};
const rustig = matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ---- de houding ----
   Het karakter komt uit filmpjes. Maker: heel kijkt ze op uit haar boekje en merkt je op, van dichtbij luistert ze en glimlacht. Surfer: heel leest hij een golf in de verte en ziet dan jou, van dichtbij blaast hij het haar uit zijn ogen. Daartussen ademen ze alleen.
   Uil: heel kijkt hij weg, gluurt terug en gaat rechtop staan, van dichtbij duikt hij in zijn trui en komt weer tevoorschijn. Otter: heel springt hij van ongeduld en trekt zijn duikbril recht, van dichtbij daagt hij je uit met een grijns.
   t: de klok, g: seconden sinds het gebaar begon, k: seconden sinds de laatste keer knipperen */
const zacht = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, boog = (g, a, b, c, d) => zacht((g - a) / (b - a)) * (1 - zacht((g - c) / (d - c)));
export const BPS = 16, duurVan = (wie, heel) => { const f = AVATARS[wie].film; return f ? f[heel ? "heel" : "dicht"].n / BPS : DUUR; };
/* welk beeld van het filmpje, en hoeveel ervan: aan begin en eind vloeit het over in het stille beeld */
export const filmNu = (f, g) => { const d = f.n / BPS; return g < 0 || g >= d ? null : { beeld: Math.min(f.n - 1, Math.floor(g * BPS)), mate: Math.min(1, g / .15, (d - g) / .15) }; };
const DUUR = 2.2;
export function houding(wie, t, g, k) {
  const h = { hoek: 0, kin: 0, leun: 0, hup: 0, plat: 0, knip: 0, oog: 0 }; if (rustig) return h;
  h.plat = .0035 * Math.sin(t * 1.7); h.leun = .004 * Math.sin(t * .9); h.hoek = .010 * Math.sin(t * .62); h.knip = k < .09 ? k / .09 : k < .14 ? 1 : Math.max(0, 1 - (k - .14) / .17);
  if (g >= 0 && g < duurVan(wie, true)) h.knip = 0; // in het filmpje knippert hij zelf
  if (wie === "skater") h.hoek = 0; // zijn plank staat naast hem en mag niet meebuigen
  return h;
}

/* ---- het gezicht, voor deze tekenaar en voor kies.js ----
   p in breedten van het portret, y van boven. Geeft terug waar de kleur vandaan komt; lijn is de wimperrand van een oog dat dichtgaat */
export const GEZICHT = `
float klok_(vec2 v, float r, float q){ return exp(-(v.x * v.x + v.y * v.y * q) / (r * r)); }
vec2 oog_(vec2 s, vec4 o, float hel, float dicht, float blij, inout float lijn){
  vec2 d = s - o.xy; d.y -= hel * d.x; float q = d.x / o.z; if (abs(q) >= 1.0 || dicht < 0.004) return s;
  float w = sqrt(1.0 - q * q), t = -o.w * w, b = o.w * w, c = clamp(o.w * mix(0.42, 0.30, blij) * w - blij * o.w * 0.30 * (w - 0.35), t, b);   // een knipoog sluit in een boogje omhoog
  float u = mix(t, c, dicht), l = mix(b, c, dicht), B = -o.w * 1.75, K = o.w * 2.1, ts = t - o.w * 0.20 * dicht * w, bs = b + o.w * 0.14 * dicht * w, y = d.y;
  if (y > B && y < u) y = B + (y - B) * (ts - B) / max(u - B, 1e-4); else if (y >= l && y < K) y = K - (K - y) * (K - bs) / max(K - l, 1e-4);
  float dik = o.w * 0.15 * pow(w, 0.6); lijn = max(lijn, smoothstep(0.55, 0.95, dicht) * smoothstep(dik, dik * 0.35, abs(d.y - c)));
  return vec2(s.x, o.y + y + hel * d.x);
}
vec2 gezicht(vec2 p, vec4 o0, vec4 o1, vec2 hel, vec3 m0, vec3 m1, vec2 wang, float knip, float oog, out float lijn){
  vec2 s = p; lijn = 0.0;
  if (oog > 0.004) { float e = klok_(p - m0.xy, 0.062, 1.0) * oog * m0.z; s += e * vec2(0.021, 0.025); e = klok_(p - m1.xy, 0.062, 1.0) * oog * m1.z; s += e * vec2(-0.021, 0.025);
    s.y += klok_(p - wang, 0.086, 1.0) * oog * 0.017; s.y -= klok_(p - o0.xy + vec2(0.0, o0.w * 2.1), o0.z * 1.1, 1.6) * oog * 0.015; s.y += klok_(p - o1.xy + vec2(0.0, o1.w * 2.2), o1.z * 1.1, 1.6) * oog * 0.011; }
  s = oog_(s, o0, hel.x, max(knip, oog), oog, lijn); return oog_(s, o1, hel.y, knip, 0.0, lijn);
}`;
export const gezichtVan = a => ({ ogen: a.ogen.map(o => o.slice(0, 4).map(v => v / 512)), hel: a.ogen.map(o => o[4]), mond: a.mond.map(m => [m[0] / 512, m[1] / 512, m[2]]), wang: a.wang.map(v => v / 512) });

export const RING = .8, VOET = .86; // waar de ring ophoudt, en waar het portret onderaan begint
/* waar de hele avatar staat als zijn hoofd in een schijf met midden cx, cy en straal R past: linksboven, en hoe groot een beeldpunt van het lijf dan is */
export const landing = (wie, cx, cy, R) => { const a = AVATARS[wie], b = 2 * a.maat * R / 512, k = b / a.heel[3]; return { x: cx - a.maat * R - a.heel[4] * k, y: cy + (VOET + a.laag) * R - a.hoog * b - a.heel[5] * k, schaal: k }; };

/* ---- de tekenaar ---- */
const FRAG = `#version 300 es
precision highp float; out vec4 uit;
uniform sampler2D uLijf, uPortret, uFilm; uniform vec4 uFv, uFa; uniform float uFs; uniform vec4 uNaar, uVak, uOp, uKop, uPose, uO0, uO1, uGez; uniform vec3 uM0, uM1, uSchijf; uniform vec2 uHel, uWang, uMaat; uniform float uOpen; uniform vec2 uLod;
${GEZICHT}
void main(){
  vec2 f = vec2(gl_FragCoord.x, uMaat.y - gl_FragCoord.y), b = (f - uNaar.xy) / uNaar.z; float H = uVak.z;
  b.y += uPose.w; b.y = H - (H - b.y) / (1.0 + uGez.w); b.x -= uGez.z * (H - b.y);                                         // sprong, inveren, leunen
  float w = smoothstep(uKop.y + uKop.z, uKop.y - uKop.z, b.y), h = -uPose.x * w; vec2 d = b - uKop.xy; b = uKop.xy + mat2(cos(h), sin(h), -sin(h), cos(h)) * d - vec2(0.0, uPose.y * w);   // het hoofd draait om de nek
  vec4 c = vec4(0.0); if (b.x > 0.5 && b.x < uVak.y - 0.5 && b.y > 0.5 && b.y < H - 0.5) c = textureLod(uLijf, vec2((uVak.x * 330.0 + b.x) / 1320.0, b.y / 680.0), uLod.x);
  vec2 p = (b - uOp.yz) / uOp.x / 512.0; float hp = uOp.w / 512.0;
  if (p.x > 0.004 && p.x < 0.996 && p.y > 0.004 && p.y < hp - 0.004) {
    float lijn; vec2 s = gezicht(p, uO0, uO1, uHel, uM0, uM1, uWang, uGez.x, uGez.y, lijn), t; vec4 v;
    t = vec2((uKop.w + clamp(s.x, 0.006, 0.994)) / 4.0, (768.0 - uOp.w + s.y * 512.0) / 768.0);
    v = textureLod(uPortret, t, uLod.y); v.rgb = mix(v.rgb, vec3(0.13, 0.075, 0.055) * v.a, lijn * 0.88);
    // het portret houdt onderaan op in een cirkel; daar neemt het lijf het over
    vec2 m = p - vec2(0.5, hp - 0.5); float r = m.y < 0.0 ? smoothstep(0.0, 0.03, min(p.x, 1.0 - p.x)) : smoothstep(0.475, 0.40, length(m));
    c = mix(c, v, r * smoothstep(0.0, 0.02, p.y));
  }
  if (uFa.w > 0.0) { vec2 t = ((uFs < 1.5 ? b : p) - uFv.xy) / uFv.zw; if (t.x > 0.004 && t.x < 0.996 && t.y > 0.003 && t.y < 0.997) { vec4 v = textureLod(uFilm, (vec2(mod(uFa.z, uFa.x), floor(uFa.z / uFa.x)) + t) / uFa.xy, uFs < 1.5 ? 0.0 : uLod.x); if (uFs < 1.5) v = vec4(min(v.rgb, vec3(1.0)), textureLod(uFilm, vec2(t.x, 0.5 + t.y * 0.5), 0.0).r), v.rgb = min(v.rgb, v.a); c = mix(c, v, uFa.w * smoothstep(0.995, 0.96, t.y)); } }
  // in de ring: onder binnen de kom, het hoofd erbovenuit. uOpen: hoe ver het lijf er nog buiten mag
  vec2 q = (f - uSchijf.xy) / uSchijf.z; float aa = 1.3 / uSchijf.z, mag = mix(${RING}, 2.6, smoothstep(0.02, 0.45, -q.y)) + uOpen;
  float rand = aa + 0.30 * min(uOpen, 1.0); uit = c * smoothstep(rand, -rand, length(q) - mag) * smoothstep(rand, -rand, abs(q.x) - 1.2 - uOpen);   // boven de ring blijft alleen het hoofd, niet wat ernaast staat
}`;
let gl = null, prog = null, plek = {}, vlak = null; const beelden = {};
function start() {
  if (gl !== null) return gl; gl = false; try {
    vlak = document.createElement("canvas"); const g = vlak.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false }); if (!g) return gl;
    const sh = (soort, bron) => { const s = g.createShader(soort); g.shaderSource(s, bron); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(s)); return s; };
    prog = g.createProgram(); g.attachShader(prog, sh(g.VERTEX_SHADER, "#version 300 es\nin vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }")); g.attachShader(prog, sh(g.FRAGMENT_SHADER, FRAG)); g.linkProgram(prog); if (!g.getProgramParameter(prog, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(prog)); g.useProgram(prog);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(prog, 0, "a"); g.vertexAttribPointer(g.getAttribLocation(prog, "a"), 2, g.FLOAT, false, 0, 0);
    for (let i = 0, n = g.getProgramParameter(prog, g.ACTIVE_UNIFORMS); i < n; i++) { const u = g.getActiveUniform(prog, i).name; plek[u] = g.getUniformLocation(prog, u); }
    vlak.addEventListener("webglcontextlost", () => { gl = false; }); gl = g;
  } catch (e) { console.warn("avatar", e); }
  return gl;
}
const KOP = "beeld/avatars-groot.webp", LIJF = "beeld/avatars-staand.webp";
/* het hele figuur is een echt filmpje: boven de kleur, eronder de dekking (proef/snij.py). Speelt het toestel het niet af, bijvoorbeeld bij weinig stroom, dan blijft hij staan en ademt hij */
function video(src) {
  const v = document.createElement("video"); v.muted = v.playsInline = true; v.preload = "auto"; const o = { v, t: null };
  o.af = fetch(new URL(src, import.meta.url)).then(r => r.ok ? r.blob() : Promise.reject(r.status)).then(b => new Promise((ja, nee) => { v.onerror = nee; v.src = o.url = URL.createObjectURL(b); /* een iPhone laadt pas beeld als je afspeelt: even aanzetten en terug naar het begin */ v.play().then(() => { v.pause(); v.currentTime = 0; ja(); }, () => { if (v.readyState > 3) ja(); else { v.oncanplaythrough = ja; v.load(); } }); })).then(() => { o.klaar = true; }, e => { console.warn("filmpje", e); }); return o;
}
function haal(src, scherp) { // een beeld, en als er een tekenaar is ook als textuur
  if (src.endsWith(".mp4")) return beelden[src] ||= video(src);
  const b = beelden[src] ||= (() => { const i = new Image(); i.src = new URL(src, import.meta.url).href; const o = { i, t: null, af: i.decode().then(() => { o.klaar = true; }, () => {}) }; return o; })();
  if (b.klaar && !b.t && start()) { b.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, b.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b.i); if (!scherp) gl.generateMipmap(gl.TEXTURE_2D);
    for (const [n, w] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, scherp ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, n, w); }
  return b;
}
export const klaarVoor = (wie, heel) => Promise.all([KOP, LIJF, ...(heel && !rustig && AVATARS[wie].film ? [AVATARS[wie].film.heel.src] : [])].map(s => haal(s, s.includes("film-heel")).af));
const weg = src => { const b = beelden[src]; if (b?.t) gl.deleteTexture(b.t); if (b?.v) { b.v.pause(); b.v.removeAttribute("src"); URL.revokeObjectURL(b.url); } delete beelden[src]; }; // het grote filmpje is alleen voor de opening

/* tekent een figuur in ctx. R: straal van de schijf, mx en my: haar midden, alles in beeldpunten van het canvas */
function teken(ctx, B, H, a, wie, R, mx, my, h, open, film) {
  const p = haal(KOP), l = haal(LIJF), f = film && haal(film.src, film.heel); if (!p.klaar || !l.klaar) return false;
  const q = landing(wie, mx, my, R), [vak, b, hoog, s, ox, oy] = a.heel; ctx.clearRect(0, 0, B, H);
  if (!start() || !p.t || !l.t) { ctx.save(); if (open < 1) { ctx.beginPath(); ctx.arc(mx, my, RING * R, 0, Math.PI); ctx.lineTo(mx - 1.1 * R, my - .3 * R); ctx.lineTo(mx - 1.1 * R, 0); ctx.lineTo(mx + 1.1 * R, 0); ctx.lineTo(mx + 1.1 * R, my - .3 * R); ctx.clip(); } const Z = l.i.naturalWidth / 1320; ctx.drawImage(l.i, vak * 330 * Z, 0, b * Z, hoog * Z, q.x, q.y, b * q.schaal, hoog * q.schaal); ctx.restore(); return true; } // zonder WebGL: stil
  if (vlak.width < B || vlak.height < H) { vlak.width = Math.max(vlak.width, B); vlak.height = Math.max(vlak.height, H); }
  const g = gl, u = plek, z = a.g ||= gezichtVan(a); g.viewport(0, 0, B, H); g.enable(g.SCISSOR_TEST); g.scissor(0, 0, B, H); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
  g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, l.t); g.uniform1i(u.uLijf, 0); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, p.t); g.uniform1i(u.uPortret, 1);
  g.uniform2f(u.uMaat, B, H); g.uniform4f(u.uNaar, q.x, q.y, q.schaal, 0); g.uniform4f(u.uVak, vak, b, hoog, 0); g.uniform4f(u.uOp, s, ox, oy, a.hoog); g.uniform4f(u.uKop, ...a.nek, a.vak); g.uniform4f(u.uPose, h.hoek, h.kin, 0, h.hup); g.uniform4f(u.uGez, h.knip, h.oog, h.leun, h.plat);
  g.uniform4f(u.uO0, ...z.ogen[0]); g.uniform4f(u.uO1, ...z.ogen[1]); g.uniform2f(u.uHel, ...z.hel); g.uniform3f(u.uM0, ...z.mond[0]); g.uniform3f(u.uM1, ...z.mond[1]); g.uniform2f(u.uWang, ...z.wang); g.uniform3f(u.uSchijf, mx, my, R); g.uniform1f(u.uOpen, open); g.uniform2f(u.uLod, Math.max(0, .678 - Math.log2(q.schaal) - .3), Math.max(0, Math.log2(1 / (s * q.schaal)) - .3));
  if (f?.v && !f.v.paused && f.v.readyState > 1) { // het beeld van nu
    g.activeTexture(g.TEXTURE2); if (!f.t) { f.t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, f.t); for (const [n, w] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, n, w); }
    g.bindTexture(g.TEXTURE_2D, f.t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, f.v); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  }
  if (f?.t) { g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, f.t); g.uniform1i(u.uFilm, 2); g.uniform4f(u.uFv, ...film.vak); g.uniform4f(u.uFa, film.kol, film.rij, f.v ? 0 : film.beeld, film.mate); g.uniform1f(u.uFs, film.heel ? 1 : 2); g.uniform2f(u.uLod, Math.max(0, .678 - Math.log2(q.schaal) - .3), 0); } else { g.uniform1i(u.uFilm, 1); g.uniform4f(u.uFa, 1, 1, 0, 0); }
  g.drawArrays(g.TRIANGLES, 0, 3); ctx.drawImage(vlak, 0, vlak.height - H, B, H, 0, 0, B, H); return true;
}

/* ---- het element ---- */
const levend = new Set(); let loopt = 0, vorig = 0;
const lus = nu => { loopt = levend.size && !document.hidden ? requestAnimationFrame(lus) : 0; let vlot = false; for (const s of levend) vlot ||= s.druk(nu); if (nu - vorig < (vlot ? 14 : 30)) return; vorig = nu; for (const s of levend) s.beeld(nu); };
const ga = () => { if (!loopt) loopt = requestAnimationFrame(lus); }; document.addEventListener("visibilitychange", ga);
const V0 = "cubic-bezier(.45,0,.15,1)", WEG = .34;
class Schijf extends HTMLElement {
  static observedAttributes = ["wie"];
  connectedCallback() { if (!this.doek) { this.append(document.createElement("i")); this.doek = document.createElement("canvas"); this.append(this.doek); this.t0 = -1e9; this.k0 = performance.now() + Math.random() * 3000; this.f = Math.random() * 6; this.open = 0; this.rek = 1; } this.klaar = false; levend.add(this); ga(); }
  disconnectedCallback() { levend.delete(this); }
  attributeChangedCallback() { const a = AVATARS[this.getAttribute("wie")]; if (!a) return; this.a = a; this.klaar = false; this.style.setProperty("--kom", a.diep); this.style.setProperty("--licht", a.licht); haal(KOP); haal(LIJF); }
  druk(nu) { return !!this.vlucht || nu - this.t0 < this.duur * 1000; }
  get duur() { return this.a ? duurVan(this.getAttribute("wie"), this.open > 0) : DUUR; }
  /* zijn eigen gebaar: het filmpje als hij dat heeft (zodra het binnen is) */
  leef(wacht = 0) { if (rustig || performance.now() - this.t0 <= this.duur * 1000) return; const f = this.a.film?.[this.open > 0 ? "heel" : "dicht"], ga = () => { if (performance.now() - this.t0 > this.duur * 1000) { this.t0 = performance.now() + wacht; const v = f && beelden[f.src]?.v; if (v) setTimeout(() => { v.currentTime = 0; v.play().catch(() => {}); }, wacht); } }; if (f) haal(f.src, this.open > 0).af.then(ga); else ga(); }
  /* neemt de houding van een ander over: zo zie je niet dat er een tweede beeld is */
  neem(e) { for (const k of ["f", "t0", "k0", "open"]) this[k] = e[k]; this.klaar = false; this.beeld(performance.now()); }
  /* heel, met zijn voeten onderaan het vak r (links, boven, hoogte op het scherm) */
  sta(r) {
    this.vlucht?.cancel(); this.vlucht = null; this.style.translate = this.style.scale = ""; const c = this.getBoundingClientRect(), R = c.width / 2, q = landing(this.getAttribute("wie"), 0, 0, R), s = r.height / (this.a.heel[2] * q.schaal);
    this.van = { translate: `${r.left - q.x * s - (c.left + R)}px ${r.top - q.y * s - (c.top + R)}px`, scale: String(s) }; Object.assign(this.style, this.van); this.rek = s; this.open = 20; this.uit = 0; this.style.setProperty("--ring", 0); this.klaar = false; this.beeld(performance.now());
  }
  /* eerst sluit de ring zich om hem heen, nog op zijn plaats en in het donker; pas als het lijf weg is vliegt hij naar zijn eigen plek (WEG: vanaf waar) */
  land(duur = 1240) {
    if (!this.van) return Promise.resolve(); this.style.translate = this.style.scale = ""; const af = () => { this.vlucht = null; this.van = null; this.open = 0; this.rek = 1; this.style.removeProperty("--ring"); this.klaar = false; this.t0 = -1e9; if (this.a.film) { weg(this.a.film.heel.src); haal(this.a.film.dicht.src); } this.beeld(performance.now()); };
    this.uit = performance.now(); if (rustig) { af(); return Promise.resolve(); }
    this.vlucht = this.animate([{ ...this.van, offset: 0 }, { ...this.van, offset: WEG, easing: V0 }, { translate: "0px 0px", scale: "1", offset: 1 }], { duration: duur, fill: "backwards" }); ga(); const v = this.vlucht; return v.finished.then(() => { if (this.vlucht === v) af(); }, () => {});
  }
  beeld(nu) {
    const d = this.offsetWidth; if (!d || !this.a || (rustig && this.klaar && this.d === d) || (this.klaar && !this.vlucht && !this.checkVisibility?.({ visibilityProperty: true }))) return;
    if (this.vlucht) { const p = (this.vlucht.currentTime || 0) / this.vlucht.effect.getTiming().duration, r = zacht(p / (WEG * .5)), o = 1 - zacht((p - .03) / (WEG * .88 - .03)); this.style.setProperty("--ring", r.toFixed(3)); this.open = o < .002 ? 0 : 7 * o * o; }
    if (nu - this.k0 > 0 && nu - this.k0 > 400) this.k0 = nu + 2200 + Math.random() * 4200; // knippert af en toe vanzelf
    const wie = this.getAttribute("wie"), R = d / 2, q = landing(wie, 0, 0, R), [, B, H] = this.a.heel, heel = this.open > 0, L = heel ? Math.min(-1.2 * R, q.x - 26 * q.schaal) : -1.2 * R, T = heel ? Math.min(-1.7 * R, q.y - 46 * q.schaal) : -1.7 * R, b = (heel ? Math.max(1.2 * R, q.x + (B + 26) * q.schaal) : 1.2 * R) - L, h = (heel ? q.y + H * q.schaal + 2 : R) - T;
    const px = Math.min(3, devicePixelRatio || 1) * (d < 100 ? 1.25 : 1) * Math.max(1, this.rek), c = this.doek, W = Math.ceil(b * px), K = Math.ceil(h * px); if (c.width !== W || c.height !== K) { c.width = W; c.height = K; }
    if (this.vak !== `${L}|${T}|${b}|${h}`) { this.vak = `${L}|${T}|${b}|${h}`; Object.assign(c.style, { left: R + L + "px", top: R + T + "px", width: W / px + "px", height: K / px + "px" }); }
    const g = (nu - this.t0) / 1000, F = this.a.film?.[heel || this.vlucht ? "heel" : "dicht"], n = F && !rustig && filmNu(F, g), film = n && { ...F, ...n, heel: heel || !!this.vlucht, mate: n.mate * (this.vlucht ? Math.max(0, 1 - (nu - this.uit) / 200) : 1) };
    this.klaar = teken(c.getContext("2d"), W, K, this.a, wie, R * px, -L * px, -T * px, houding(wie, nu / 1000 + this.f, g, (nu - this.k0) / 1000 < 0 ? 9 : (nu - this.k0) / 1000), this.open, film); this.d = d;
  }
}
customElements.define("av-schijf", Schijf);
