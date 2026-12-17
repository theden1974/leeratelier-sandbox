// De mist (R-tuin-32): één bron voor de tuin (../index.html) en het raam naar de tuin op Home (src/voorstel.js).
// Rol: sfeer met belofte, geen stand. Hij drijft met de wind, scheurt open en dicht, heeft licht en schaduw,
// is helder om haar heen en wijkt waar ze heen kijkt. Hij trekt niet op als beloning.
// Snelheden en schaal staan hier één keer, zodat Home en de tuin hetzelfde ademen.
export const MIST = {drift: .16, driftFijn: .26, tint: .2, schaal: .045, schaalFijn: .13};

// ruis en fbm: hetzelfde in de tuin en op Home
export const RUIS_GLSL = `
float hsh(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float ruis(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hsh(i),hsh(i+vec2(1.,0.)),f.x), mix(hsh(i+vec2(0.,1.)),hsh(i+vec2(1.,1.)),f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++){ s += a*ruis(p); p = p*2.03 + vec2(1.7, 9.2); a *= .5; } return s; }
`;

// het mistveld zelf: dichtheid op een plek (n² geeft open plekken en dikke banken) en de kleur met licht en schaduw
export const MIST_GLSL = `
float mistVeld(vec2 w, float t, vec2 wind){ float n = fbm(w*${MIST.schaal} + t*${MIST.drift}*wind) + .35*fbm(w*${MIST.schaalFijn} - t*${MIST.driftFijn}*wind.yx); return .18 + 1.9*n*n; }
vec3 mistTint(vec3 k, vec3 licht, vec2 w, float t, vec2 wind){ float n = fbm(w*.07 + t*${MIST.tint}*wind + 5.3); return k*(.86 + .26*n) + licht*.04*smoothstep(.55, .85, n); }
`;
