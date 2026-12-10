import{$r as e,Rt as t,U as n,_r as r,ft as i,io as a,ir as o,lr as s,no as c,ro as l}from"./three.core-CVy_Bt7O.js";var u=`
float sgGlyph(float id, vec2 uv) {
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;
  float g = mod(floor(id), 32.0);
  return texture2D(tRunes, (vec2(mod(g, 8.0), 3.0 - floor(g / 8.0)) + uv) / vec2(8.0, 4.0)).r;
}
// a stroke of half-width w, d away: never thinner than can be drawn, and fainter for it instead
float sgLine(float d, float w, float px) { float ww = max(w, px * 0.75); return (1.0 - smoothstep(ww - px * 0.75, ww + px * 0.75, d)) * min(1.0, w / ww); }
// The same circle in a heavier hand, for one that has to be read from far off and at a glance (Nadir's: in the sky,
// under their feet, and where they will land). Every part that says whose circle it is, drawn broad: the rim with the
// marks of a dial, the band of runes (fewer, and larger), a broken ring, the figure with the same figure turned
// through it and a rune in a roundel at each corner, and the heart. None of the fine work between. Written as the
// other is, from the rim inward.
float sigilBold(vec2 c, float sides, float turn, float written, float px) {
  float r = length(c);
  if (r > 1.0 || written <= 0.0) return 0.0;
  float a = atan(c.y, c.x), seg = 6.2832 / sides, I = 0.0;
  // the rim: a broad ring with its own light about it, the marks of a dial (every fourth one longer), a fine ring
  I += sgLine(abs(r - 0.955), 0.03, px) * 1.3 + exp(-abs(r - 0.955) * 16.0) * 0.35 * (1.0 - smoothstep(0.975, 1.0, r)) + sgLine(abs(r - 0.862), 0.009, px);
  float ta = (a + turn * 0.3) / 6.2832 * 48.0;
  I += sgLine(abs(fract(ta) - 0.5) / 48.0 * 6.2832 * r, 0.007, px) * step(0.875, r) * step(r, 0.893 + 0.022 * step(mod(floor(ta), 4.0), 0.5));
  // a band of runes: fourteen, large
  float k1 = (a + turn) / 6.2832 * 14.0;
  I += sgGlyph(floor(k1) * 5.0 + 3.0, vec2(fract(k1) * 1.3 - 0.15, (r - 0.672) / 0.17)) * 1.25;
  I += sgLine(abs(r - 0.652), 0.009, px);
  // a broken ring, turning the other way
  I += sgLine(abs(r - 0.607), 0.008, px) * step(0.4, fract((a - turn * 0.9) / 6.2832 * 9.0));
  // the figure, turning the other way: al is the angle from the nearest corner, am from the middle of the nearest side
  float R = 0.555, a2 = a - turn * 0.7, f = floor(a2 / seg + 0.5), al = a2 - f * seg, am = a2 + seg * 0.5; am -= floor(am / seg + 0.5) * seg;
  vec2 q = r * vec2(cos(al), sin(al)) - vec2(R, 0.0);
  float dR = length(q), clear = smoothstep(0.118, 0.132, dR) * step(r, R + 0.012);
  I += sgLine(abs(r * cos(am) - R * 0.5), 0.012, px) * clear + sgLine(abs(r * cos(al) - R * 0.5), 0.007, px) * clear * 0.8;
  // a roundel at each corner, with its rune
  I += sgLine(abs(dR - 0.118), 0.01, px) + sgGlyph(f * 7.0 + 11.0, vec2(q.y, q.x) / 0.17 + 0.5) * step(dR, 0.105) * 1.25;
  // within: a ring, a faint light across all of it, and the heart
  I += sgLine(abs(r - 0.2), 0.008, px) + 0.05 * step(r, 0.955) + exp(-r * r * 60.0) * 1.4;
  float zone = r > 0.85 ? 0.0 : r > 0.63 ? 1.0 : r > 0.23 ? 2.0 : 3.0, pz = clamp(written * 4.6 - zone, 0.0, 1.0), af = fract(a / 6.2832 + 0.27 * zone + 0.5);
  return I * (step(af, pz) + (1.0 - step(1.0, pz)) * step(0.001, pz) * exp(-(af - pz) * (af - pz) * 1600.0) * 2.5);
}
// c: -1 to 1 across the circle. sides: the corners of its figure. turn: how far its parts have turned. written: 0 to 1.
float sigil(vec2 c, float sides, float turn, float written, float px) {
  float r = length(c);
  if (r > 1.0 || written <= 0.0) return 0.0;
  float a = atan(c.y, c.x), seg = 6.2832 / sides, I = 0.0;
  // the rim, and the marks of a dial in it (every eighth one longer)
  I += sgLine(abs(r - 0.972), 0.02, px) + sgLine(abs(r - 0.9), 0.006, px);
  float ta = (a + turn * 0.3) / 6.2832 * 96.0;
  I += sgLine(abs(fract(ta) - 0.5) / 96.0 * 6.2832 * r, 0.004, px) * step(0.908, r) * step(r, 0.927 + 0.022 * step(mod(floor(ta), 8.0), 0.5));
  // a band of runes
  float k1 = (a + turn) / 6.2832 * 22.0;
  I += sgGlyph(floor(k1) * 5.0 + 3.0, vec2(fract(k1) * 1.16 - 0.08, (r - 0.757) / 0.13));
  I += sgLine(abs(r - 0.742), 0.006, px);
  // a broken ring
  I += sgLine(abs(r - 0.705), 0.005, px) * step(0.36, fract((a - turn * 0.6) / 6.2832 * 30.0));
  // the figure, turning the other way: al is the angle from the nearest corner, am from the middle of the nearest side
  float a2 = a - turn * 0.7, f = floor(a2 / seg + 0.5), al = a2 - f * seg, am = a2 + seg * 0.5; am -= floor(am / seg + 0.5) * seg;
  float dR = length(r * vec2(cos(al), sin(al)) - vec2(0.66, 0.0)), clear = smoothstep(0.088, 0.1, dR) * step(r, 0.672);
  I += sgLine(abs(r * cos(am) - 0.66 * cos(seg * 0.5)), 0.006, px) * clear;
  // the star through it (with three corners: the same figure again, turned between them), and the rosette
  float star = 9.0, rose = 9.0;
  for (int j = -1; j <= 1; j++) {
    float aj = al + float(j) * seg; vec2 p = r * vec2(cos(aj), sin(aj));
    if (sides > 3.5) star = min(star, abs(p.x - 0.66 * cos(seg)) + step(seg, abs(aj)) * 9.0);
    rose = min(rose, abs(length(p - vec2(0.33, 0.0)) - 0.33));
  }
  if (sides < 3.5) star = abs(r * cos(al) - 0.66 * cos(seg * 0.5));
  I += sgLine(star, 0.005, px) * clear * 0.9 + sgLine(rose, 0.004, px) * clear * step(0.37, r) * 0.55;
  // a roundel at each corner, with its rune
  vec2 q = r * vec2(cos(al), sin(al)) - vec2(0.66, 0.0);
  I += sgLine(abs(dR - 0.088), 0.006, px) + sgGlyph(f * 7.0 + 11.0, vec2(q.y, q.x) / 0.125 + 0.5) * step(dR, 0.08);
  // within: two rings, a smaller band of runes going the other way, a small figure, and the heart
  I += sgLine(abs(r - 0.36), 0.007, px) + sgLine(abs(r - 0.335), 0.004, px) + sgLine(abs(r - 0.225), 0.005, px);
  float k2 = (a - turn * 1.3) / 6.2832 * 12.0;
  I += sgGlyph(floor(k2) * 3.0 + 17.0, vec2(fract(k2) * 1.2 - 0.1, (r - 0.238) / 0.088));
  float a3 = a + turn * 1.1 + seg * 0.5; a3 -= floor(a3 / seg + 0.5) * seg;
  I += sgLine(abs(r * cos(a3) - 0.2 * cos(seg * 0.5)), 0.005, px) * step(r, 0.205);
  I += (1.0 - smoothstep(0.035, 0.05, r)) * 1.5 + sgLine(abs(r - 0.085), 0.004, px);
  // written: the rim first, then the runes and the figure, then what is within; each drawn round by a bright point
  float zone = r > 0.89 ? 0.0 : r > 0.69 ? 1.0 : r > 0.345 ? 2.0 : 3.0, pz = clamp(written * 4.6 - zone, 0.0, 1.0), af = fract(a / 6.2832 + 0.27 * zone + 0.5);
  return I * (step(af, pz) + (1.0 - step(1.0, pz)) * step(0.001, pz) * exp(-(af - pz) * (af - pz) * 1600.0) * 2.5);
}
`,d=new l(-.5,.56,-.66).normalize(),f={x0:-128,z0:-128,size:256},p=(e,t=1)=>new n(e).multiplyScalar(t);function m(){let n={uNow:{value:0},uSun:{value:d.clone()},uSunCol:{value:p(`#fff0d2`,1.22)},uSkyCol:{value:p(`#7c92ff`,.72)},uHaze:{value:p(`#8fbdf6`)},uHazeSun:{value:p(`#e9e2d2`)},uAirK:{value:.0044},uWind:{value:new a(.86,.5,.55,0)},uPush:{value:[new a(0,0,1,0),new a(0,0,1,0),new a(0,0,1,0),new a(0,0,1,0)]},uRide:{value:Array.from({length:16},()=>new o)},tHeight:{value:null},tKind:{value:null},tState:{value:null},tTrees:{value:null},tRunes:{value:null},uLamp:{value:[0,1,2,3].map(()=>new a(0,-999,0,1))},uLampCol:{value:[0,1,2,3].map(()=>new l)},uGust:{value:new a(0,0,1,0)},uGustDir:{value:new c(1,0)},uGustTail:{value:0},uLampOn:{value:0},uShock:{value:new a(0,0,0,0)},uHole:{value:new a(0,0,0,0)},uTwist:{value:new a(0,0,1,0)},uFlood:{value:new a(0,0,1,0)},uCut:{value:new a(0,1,0,-1e4)},uCutGlow:{value:new a(0,.07,0,0)},uCutO:{value:new a},uCutA:{value:new a(1,0,0,0)},uCutB:{value:new a(0,0,1,0)},uWell:{value:new a(0,0,1,0)},uWellS:{value:0},uSeal:{value:new a(0,0,1,0)},uSealCol:{value:new l(1,1,1)},uSealSides:{value:3},uSealWritten:{value:1},uRing:{value:[0,1,2,3,4,5].map(()=>new a(0,0,1,0))},uRingCol:{value:[0,1,2,3,4,5].map(()=>new l(1,1,1))},uRingSides:{value:[3,3,3,3,3,3]},uMap:{value:new a(f.x0,f.z0,1/f.size,f.size)},uG1:{value:p(`#56b23a`)},uG2:{value:p(`#8cc63a`)},uG3:{value:p(`#cfd058`)},uG4:{value:p(`#2a8c46`)},uScorch:{value:new a(0,0,0,0)},uEarth:{value:p(`#d4a468`)},uSand:{value:p(`#d9c896`)},uAsh:{value:p(`#2a2622`)},uFrost:{value:p(`#dff2ff`)}},s=new Float32Array(6144);for(let e=0;e<512;e++)s[(1024+e)*4+3]=1;let u=new i(s,512,3,e,t);return u.magFilter=u.minFilter=r,u.needsUpdate=!0,n.tParts={value:u},{uniforms:n,parts:{data:s,tex:u,W:512},share(e){for(let t of Object.keys(n))e.uniforms[t]=n[t]}}}var h=`
uniform float uNow; uniform vec3 uSun; uniform vec3 uSunCol; uniform vec3 uSkyCol; uniform vec3 uHaze; uniform vec3 uHazeSun; uniform float uAirK; uniform vec4 uScorch;
uniform vec4 uWind; uniform vec4 uPush[4]; uniform vec4 uGust; uniform vec2 uGustDir; uniform float uGustTail; uniform float uLampOn; uniform vec4 uShock; uniform vec4 uHole; uniform vec4 uTwist; uniform vec4 uFlood;
uniform vec4 uLamp[4]; uniform vec3 uLampCol[4]; uniform sampler2D tTrees;
// The Cleave's seam: a thin band of hot light where its cut lies, on whatever it cut (within its stretch only).
uniform vec4 uCut; uniform vec4 uCutGlow; uniform vec4 uCutO; uniform vec4 uCutA; uniform vec4 uCutB;
vec3 cutSeam(vec3 w) {
  if (uCutGlow.x <= 0.0) return vec3(0.0);
  // (wider further off, so that it is never thinner than a line on the screen)
  vec3 v = w - uCutO.xyz; float far = length(v), wd = uCutGlow.y * (1.0 + far * 0.035);
  float d = abs(dot(w, uCut.xyz) - uCut.w);
  if (d > wd) return vec3(0.0);
  float a = atan(dot(v, uCutB.xyz), dot(v, uCutA.xyz));
  float inside = step(-0.035, a) * step(a, uCutA.w + 0.035) * step(far, uCutO.w);
  float k = 1.0 - smoothstep(wd * 0.25, wd, d);
  // (uCutGlow.z: the Shrine's seam, red)
  return mix(mix(vec3(2.4, 0.9, 0.22), vec3(3.2, 2.6, 1.6), k * k), mix(vec3(2.6, 0.12, 0.06), vec3(3.4, 0.8, 0.5), k * k), uCutGlow.z) * k * uCutGlow.x * inside;
}
// Parts of trees, which can be moved: for each, where it was grown, where it is now (and whether it has moved at all), and how it is turned. (0: no part.)
uniform sampler2D tParts; uniform sampler2D tHeight; uniform vec4 uMap; uniform mat4 uRide[16];
vec3 partTurn(float part, vec3 n) { if (part < 0.5) return n; int i = int(part + 0.5); if (texelFetch(tParts, ivec2(i, 1), 0).w < 0.5) return n; vec4 q = texelFetch(tParts, ivec2(i, 2), 0); return n + 2.0 * cross(q.xyz, cross(q.xyz, n) + q.w * n); }
vec3 partAt(float part, vec3 p) {
  if (part < 0.5) return p;
  int i = int(part + 0.5); vec4 cur = texelFetch(tParts, ivec2(i, 1), 0);
  if (cur.w < 0.5) return p;
  vec3 v = p - texelFetch(tParts, ivec2(i, 0), 0).xyz; vec4 q = texelFetch(tParts, ivec2(i, 2), 0);
  vec3 r = cur.xyz + v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
  // (a tree that lies is pressed against the ground: nothing of it goes under)
  if (cur.w > 1.5) r.y = max(r.y, texture2D(tHeight, (r.xz - uMap.xy) * uMap.z).r + 0.07);
  return r;
}
// how much of a part's leaves have been stripped from it (0 to 1)
float partStrip(float part) { return part < 0.5 ? 0.0 : texelFetch(tParts, ivec2(int(part + 0.5), 0), 0).w; }
float aHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float aNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(aHash(i), aHash(i + vec2(1, 0)), f.x), mix(aHash(i + vec2(0, 1)), aHash(i + vec2(1, 1)), f.x), f.y); }
float aHash3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float aNoise3(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(aHash3(i), aHash3(i + vec3(1, 0, 0)), f.x), mix(aHash3(i + vec3(0, 1, 0)), aHash3(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(aHash3(i + vec3(0, 0, 1)), aHash3(i + vec3(1, 0, 1)), f.x), mix(aHash3(i + vec3(0, 1, 1)), aHash3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
// the air between the eye and a place
vec3 air(vec3 col, vec3 world) {
  vec3 v = world - cameraPosition; float d = length(v);
  float f = (1.0 - exp(-d * uAirK)) * 0.97;
  vec3 haze = mix(uHaze, uHazeSun, pow(max(dot(v / max(d, 1e-3), uSun), 0.0), 3.0) * 0.6);
  return mix(col, haze, f);
}
// the light of whatever is burning or aglow nearby, at a place
vec3 lamps(vec3 world) {
  vec3 s = vec3(0.0);
  if (uLampOn < 0.5) return s;
  for (int i = 0; i < 4; i++) { float d = distance(world, uLamp[i].xyz) / max(uLamp[i].w, 0.001); s += uLampCol[i] * (1.0 - smoothstep(0.6, 1.0, d)) / (1.0 + 7.0 * d * d); }
  return s;
}
// a thing's colour under so much sun (0 to 1) and so much open sky (0 to 1)
vec3 lit(vec3 albedo, float sun, float sky) { return albedo * (uSunCol * sun + uSkyCol * (0.42 + 0.58 * sky)); }
`,g=`
uniform sampler2D tKind; uniform sampler2D tState;
uniform vec3 uG1; uniform vec3 uG2; uniform vec3 uG3; uniform vec3 uG4; uniform vec3 uEarth; uniform vec3 uSand; uniform vec3 uAsh; uniform vec3 uFrost;
vec2 mapUv(vec2 xz) { return (xz - uMap.xy) * uMap.z; }
// what has been done to the ground at a place (its edges are ragged: it is read a little to one side, differently everywhere)
vec4 stateAt(vec2 xz) { return texture2D(tState, mapUv(xz + vec2(sin(xz.y * 1.31 + sin(xz.x * 0.53) * 2.0), sin(xz.x * 1.17 + sin(xz.y * 0.61) * 2.0)) * 0.55 + vec2(sin(xz.y * 4.3), sin(xz.x * 3.9)) * 0.16)); }
// A seal: the circle a spell draws on the ground where it works. Rings, a three-cornered figure turning inside
// them, and runes round the rim, in light.
uniform vec4 uSeal; uniform vec3 uSealCol; uniform float uSealSides; uniform float uSealWritten; uniform vec4 uRing[6]; uniform vec3 uRingCol[6]; uniform float uRingSides[6]; uniform sampler2D tRunes;
`+u+`
float sealOf(vec2 xz, vec4 s, float sides, float written) {
  if (s.w <= 0.0) return 0.0;
  vec2 q = (xz - s.xy) / s.z;
  if (dot(q, q) > 1.0) return 0.0;
  // (fewer than no corners: the circle in its heavier hand, and as much of it as is written yet)
  if (sides < 0.0) return min(sigilBold(q, -sides, uNow * 0.45, written, 0.014), 1.6) * s.w;
  return min(sigil(q, sides, uNow * 0.45, 1.0, 0.014), 1.6) * s.w;
}
float seal(vec2 xz) { return sealOf(xz, uSeal, uSealSides, uSealWritten); }
// the light of every circle there is at a place
// The Gaze's well: a flat disc of light on the ground, in hard bands like cut paper: red at its rim, orange within,
// yellow at its heart, their edges a little uneven and never still. More of it is hot the stronger the weight.
uniform vec4 uWell; uniform float uWellS;
vec3 wellLight(vec2 xz) {
  if (uWell.w <= 0.0) return vec3(0.0);
  vec2 q = (xz - uWell.xy) / uWell.z; float d = length(q);
  if (d > 1.06) return vec3(0.0);
  float a = atan(q.y, q.x);
  if (uWellS < 0.0) {
    // (not yet cast: only its mark. A ring where the ball would meet the ground, a smaller one, eight short strokes
    // between them turning slowly, and a point at its middle)
    float ringO = 1.0 - smoothstep(0.0, 0.018, abs(d - 0.97)), ringI = 1.0 - smoothstep(0.0, 0.012, abs(d - 0.32));
    float spoke = fract(a / 6.2832 * 8.0 + uNow * 0.25) - 0.5, tick = (1.0 - smoothstep(0.0, 0.03, abs(spoke) * d * 0.8)) * step(0.72, d) * step(d, 0.97);
    float mid = 1.0 - smoothstep(0.035, 0.05, d);
    return vec3(3.0, 0.4, 0.1) * (ringO + 0.7 * ringI + 0.7 * tick + mid) * uWell.w;
  }
  float wob = 0.02 * sin(a * 5.0 + uNow * 1.3) + 0.012 * sin(a * 11.0 - uNow * 2.1);
  float e = d + wob, S = uWellS;
  // How it goes, as the weight comes on. First the whole disc is one flat red. Then an orange one opens at its
  // middle and spreads; then a yellow one inside that; then a pale heart: each a flat colour with a hard edge, each
  // wider as it goes. Near the full weight the whole of it burns toward yellow-white, and the ground under it
  // cracks: dark lines run out from the middle, through the disc and a little beyond it.
  float ro = 0.82 * smoothstep(0.04, 0.5, S), ry = 0.6 * smoothstep(0.3, 0.78, S), rc = 0.36 * smoothstep(0.58, 0.97, S);
  vec3 c = vec3(2.4, 0.07, 0.04);
  c = mix(c, vec3(3.3, 0.8, 0.05), (1.0 - smoothstep(0.0, 0.012, e - ro)) * step(0.001, ro));
  c = mix(c, vec3(3.8, 2.4, 0.2), (1.0 - smoothstep(0.0, 0.012, e - ry)) * step(0.001, ry));
  c = mix(c, vec3(4.6, 4.2, 1.9), (1.0 - smoothstep(0.0, 0.012, e - rc)) * step(0.001, rc));
  float lit = (1.0 - smoothstep(0.985, 1.0, e));
  // As the ground under it breaks (and it does break: it is cracked, driven down in steps and stripped), the light
  // thins to let that be seen: the flat colours sink to a wash over the broken earth, and what stays bright is the
  // edge of each, a thin ring to a step.
  float thin = smoothstep(0.35, 0.95, S);
  float rim = (1.0 - smoothstep(0.0, 0.03, abs(e - 0.97)));
  rim += (1.0 - smoothstep(0.0, 0.022, abs(e - ro))) * step(0.001, ro) + (1.0 - smoothstep(0.0, 0.022, abs(e - ry))) * step(0.001, ry) + (1.0 - smoothstep(0.0, 0.022, abs(e - rc))) * step(0.001, rc);
  return c * lit * (mix(1.0, 0.16, thin) + min(rim, 1.0) * thin * 0.9) * uWell.w;
}
vec3 sealLight(vec2 xz) { vec3 c = wellLight(xz) + uSealCol * sealOf(xz, uSeal, uSealSides, uSealWritten); for (int i = 0; i < 6; i++) c += uRingCol[i] * sealOf(xz, uRing[i], uRingSides[i], 1.0); return c; }
// the meadow's colour at a place: at the foot of its grass, and at the tips
void meadow(vec2 xz, out vec3 root, out vec3 tip) {
  float a = aNoise(xz * 0.03 + 3.0) * 0.65 + aNoise(xz * 0.09 + 31.0) * 0.35, lush = aNoise(xz * 0.07 + 17.0), dry = aNoise(xz * 0.016 + 40.0);
  tip = mix(uG1, uG2, smoothstep(0.3, 0.72, a));
  tip = mix(tip, uG3, smoothstep(0.6, 0.86, dry) * 0.45);
  tip = mix(tip, uG4, smoothstep(0.58, 0.9, lush) * 0.6);
  root = tip * vec3(0.2, 0.42, 0.5);
}
`,_=`
vec3 cHash3(vec3 p) { p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6))); return fract(sin(p) * 43758.5453); }
void cells3(vec3 p, out float edge, out vec3 id, out vec3 centre) {
  vec3 n = floor(p), f = fract(p), mg = vec3(0.0), mr = vec3(0.0); float md = 8.0;
  for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec3 g = vec3(float(i), float(j), float(k)), r = g + cHash3(n + g) - f; float d = dot(r, r);
    if (d < md) { md = d; mr = r; mg = g; }
  }
  md = 8.0;
  for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec3 g = mg + vec3(float(i), float(j), float(k)), r = g + cHash3(n + g) - f, dr = r - mr;
    if (dot(dr, dr) > 1e-5) md = min(md, dot(0.5 * (mr + r), normalize(dr)));
  }
  edge = md; id = cHash3(n + mg + 17.0); centre = mr;
}
`;function v(e,{side:t=0,vertexPars:n=``,vertex:r=``,fragmentPars:i=``,fragment:a=``,key:o,vertexColors:c=!1,alphaToCoverage:l=!1}){let u=new s({side:t,vertexColors:!1,alphaToCoverage:l});return u.onBeforeCompile=t=>{e.share(t),t.vertexShader=h+g+n+`
`+t.vertexShader.replace(`#include <begin_vertex>`,r),t.fragmentShader=h+g+i+`
`+t.fragmentShader.replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
  normal = directionalLights[0].direction;`).replace(`#include <opaque_fragment>`,a)},u.customProgramCacheKey=()=>o,u}var y=(function(){let e=typeof document<`u`&&document.createElement(`link`).relList;return e&&e.supports&&e.supports(`modulepreload`)?`modulepreload`:`preload`})(),b=function(e,t){return new URL(e,t).href},x={},S=function(e){return e.pathname.endsWith(`.css`)},C=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw e[t]=void 0,n});return e[t]=i,i},w=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=b(t,n);let r=s(t),i=S(r);return C(x,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}if((i?e.styles:e.all).has(r.href))return;let t=document.createElement(`link`);if(t.rel=i?`stylesheet`:y,i||(t.as=`script`),t.crossOrigin=``,t.href=r.href,a&&t.setAttribute(`nonce`,a),document.head.appendChild(t),i)return new Promise((e,n)=>{t.addEventListener(`load`,e),t.addEventListener(`error`,()=>n(Error(`Unable to preload CSS for ${r}`)))})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})};export{f as a,v as c,g as i,u as l,h as n,d as o,_ as r,m as s,w as t};