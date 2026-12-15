// Het licht van het meisje: in de kijker (index.html), de meetbank (meet.html) én de wereld (../wereld/): één bron, zodat de meting meet wat de eigenaar ziet.
// Les uit run 2 (15-12): het oude licht (ACES, zon schuin van boven, belichting 1,05) liet haar 0,57 van haar eigen kleur over; zie werkwijze.md.
export const LICHT = {toon: "Neutral", belichting: 1.5, hemel: 1.6, zon: 1.6, vul: .8, rand: .7};
// alleen de lampen, voor een scène die zelf een ander beeld heeft (de wereld is geschilderd en onbelicht): zie toonOpMateriaal
export function lampen(THREE, L = LICHT){
  const g = new THREE.Group(); g.name = "licht";
  g.add(new THREE.HemisphereLight(0xfffaf0, 0x8fa870, L.hemel));
  const zon = new THREE.DirectionalLight(0xfff0dc, L.zon); zon.position.set(-1.5, 4, 4); g.add(zon);          // van voren, iets links en hoog
  const vul = new THREE.DirectionalLight(0xffffff, L.vul); vul.position.set(2.5, 1.5, 3); g.add(vul);           // zacht van rechtsvoor
  const rand = new THREE.DirectionalLight(0xdcecff, L.rand); rand.position.set(1, 2.5, -3.5); g.add(rand);      // randlicht van achter
  return {g, zon};
}
export function licht(THREE, scene, R, L = LICHT){
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE[L.toon + "ToneMapping"]; R.toneMappingExposure = L.belichting;
  const l = lampen(THREE, L); scene.add(l.g); return l;
}
// dezelfde toon en belichting op één materiaal, als de renderer zelf geen toon doet (de wereld: geen tonemapping, kleuren al in schermwaarden)
export function toonOpMateriaal(m, L = LICHT){
  m.toneMapped = false;
  // de toonfunctie van Three.js zit alleen in de shader als de renderer zelf toon doet; daarom hier een kopie van NeutralToneMapping (three r170, MIT)
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace("void main() {", NEUTRAAL + "void main() {").replace("#include <colorspace_fragment>",
    `gl_FragColor.rgb = toonNeutraal(gl_FragColor.rgb * ${L.belichting.toFixed(3)}); gl_FragColor = sRGBTransferOETF(gl_FragColor);`); };
  m.needsUpdate = true;
}
const NEUTRAAL = `vec3 toonNeutraal(vec3 color){ const float StartCompression = 0.8 - 0.04; const float Desaturation = 0.15;
  float x = min(color.r, min(color.g, color.b)); float offset = x < 0.08 ? x - 6.25 * x * x : 0.04; color -= offset;
  float peak = max(color.r, max(color.g, color.b)); if (peak < StartCompression) return color;
  float d = 1.0 - StartCompression; float newPeak = 1.0 - d * d / (peak + d - StartCompression); color *= newPeak / peak;
  float g = 1.0 - 1.0 / (Desaturation * (peak - newPeak) + 1.0); return mix(color, vec3(newPeak), g); }
`;
