// Copied by tools/sync-shorts.mjs from the video project: change it there.
/**
 * ex3d kit of Ulagam Ippo 54 "Last New Year Place", real look, everything built in code: the Earth from space (night side,
 * city lights, clouds, midnight line, date line), a sky with sun, moon, stars and clouds that also lights the scene, a sea
 * with depth colours and foam, island terrain, coconut palms, scrub, sea birds, an outrigger canoe, a tear-off paper
 * calendar and 3D fireworks. Land outlines: Natural Earth (public domain, kit/land.js). Every motion is a pure function of t.
 */
import { THREE, V3, hash, lerp, clamp01, k } from "/core.js";
import { pbr, rbox } from "/kit/real.js";
const LAND = [], renderer = null; // the Earth is not in the web copy
import { sculpt, solidMesh, grain, coat, noise, rnd, eye } from "/kit/zodiac.js";
import { tex } from "/kit/temple.js";

const G = () => new THREE.Group(), C3 = (r, g, b) => new V3(r, g, b);
/** The clock of every moving shader here: call clock(t) once a frame. */
const T = { value: 0 };
export const clock = (t) => { T.value = t; };
const NOISE = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n3(p);p=p*2.03+vec3(7.1,3.7,1.9);a*=.5;}return s;}
float fb3(vec3 p){return n3(p)*.55+n3(p*2.1+4.)*.3+n3(p*4.3+9.)*.15;}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float f2(vec2 p){float a=.5,s=0.;mat2 m=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){s+=a*n2(p);p=m*p*2.07+3.1;a*=.5;}return s;}
`;
const OUTC = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n";

// ───────────────────────── sky ─────────────────────────
/** Sky moods (linear light). sun = direction, light = [r, g, b, power] of the sun or moon that casts the shadows. */
export const SKY = {
  day: { sun: [-0.55, 0.62, 0.35], zen: [0.07, 0.2, 0.52], hor: [0.46, 0.66, 0.86], glow: [0.5, 0.45, 0.35], disc: 60, cloud: 0.46, cl: [1.25, 1.22, 1.18], cs: [0.42, 0.5, 0.62], star: 0, moon: 0, light: [1, 0.93, 0.82, 4.2], env: 1 },
  dusk: { sun: [0.32, 0.075, -1], zen: [0.035, 0.075, 0.2], hor: [0.62, 0.25, 0.1], glow: [1.7, 0.55, 0.13], disc: 90, cloud: 0.6, cl: [1.25, 0.42, 0.2], cs: [0.12, 0.1, 0.17], star: 0.1, moon: 0, light: [1, 0.55, 0.26, 3], env: 1 },
  night: { sun: [0.32, 0.075, -1], zen: [0.0035, 0.009, 0.03], hor: [0.018, 0.04, 0.095], glow: [0, 0, 0], disc: 0, cloud: 0.42, cl: [0.1, 0.13, 0.2], cs: [0.009, 0.016, 0.036], star: 1, moon: 1, light: [0.78, 0.86, 1, 1.25], env: 1.7 },
  space: { sun: [0, -0.39, -0.92], zen: [0.0012, 0.0016, 0.0035], hor: [0.0012, 0.0016, 0.0035], glow: [0, 0, 0], disc: 0, cloud: 0, cl: [0, 0, 0], cs: [0, 0, 0], star: 1.2, moon: 0, light: [1, 1, 1, 0], env: 0 },
};
let PM = null;
/** Puts a sky in the scene: set(a, b, x) mixes two moods and re-lights the scene (light + reflections). moon = [x, y, z]. */
export function heaven(scene, mood = "day", { moon = [0.25, 0.5, -1], target = [0, 0, 0], box = 8, exposure = 1, seed = 0, mapSize = 2048, cap = 0.3, ldir = null } = {}) {
  const U = { uT: T, uSun: { value: C3() }, uZen: { value: C3() }, uHor: { value: C3() }, uGlow: { value: C3() }, uDisc: { value: 0 }, uCloud: { value: 0 }, uCl: { value: C3() }, uCs: { value: C3() }, uStar: { value: 0 }, uMoon: { value: 0 }, uMd: { value: C3(...moon).normalize() }, uSeed: { value: seed }, uBake: { value: 0 }, uFlash: { value: C3() } };
  const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: U,
    vertexShader: "varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*viewMatrix*vec4(position*40.+cameraPosition,1.);}",
    fragmentShader: `varying vec3 vD;uniform float uT,uDisc,uCloud,uStar,uMoon,uSeed,uBake;uniform vec3 uSun,uZen,uHor,uGlow,uCl,uCs,uMd,uFlash;${NOISE}
    float cd(vec2 p){float a=f2(p*.9+uSeed),b=f2(p*3.1+uSeed*2.+vec2(a*1.6,0.)+uT*.012);return a*.72+b*.36;}
    void main(){vec3 d=normalize(vD);float h=max(d.y,0.);vec3 c=mix(uHor,uZen,1.-exp(-h*5.4));float s=max(dot(d,uSun),0.);
      c+=uGlow*(pow(s,5.)*.16*exp(-h*3.)+pow(s,40.)*.35+pow(s,400.)*.9);
      if(uBake<.5)c+=vec3(1.,.9,.72)*uDisc*smoothstep(.99985,.99993,s);
      if(uStar>.001&&uBake<.5&&d.y>-.9){vec3 q=d*70.;vec3 st=vec3(0);for(int j=0;j<2;j++){vec3 g=floor(q);float r=h31(g+3.);vec3 o=(g+.25+.5*vec3(h31(g+11.),h31(g+23.),h31(g+37.)));float a=length(cross(d,normalize(o)));float m=pow(r,34.);st+=mix(vec3(1.,.82,.62),vec3(.7,.84,1.),h31(g+51.))*m*exp(-a*a/(.45e-7*(1.+2.*m)))*1.3;q*=2.1;}
        float mw=exp(-pow(dot(d,normalize(vec3(.55,.45,.35)))*3.6,2.));st+=vec3(.55,.62,.8)*mw*pow(f2(d.xy*5.+d.z*4.),3.)*.12;c+=st*uStar;}
      if(uMoon>.001){float a=length(cross(d,uMd));float f=step(0.,dot(d,uMd));float m=smoothstep(.0142,.0135,a)*f;vec2 mp=vec2(dot(d,normalize(cross(uMd,vec3(0,1,0)))),d.y-uMd.y)*90.;float mare=.3+.62*smoothstep(.36,.6,f2(mp*1.5+4.));c+=uMoon*(m*vec3(1.,.97,.88)*mare*(uBake>.5?.22:1.25)+f*vec3(.5,.62,.85)*(exp(-a*26.)*.22+exp(-a*7.)*.06));}
      if(uCloud>.001&&d.y>.012){vec2 p=d.xz/(d.y+.16)*1.15+vec2(uT*.012,0.);float a=cd(p);vec3 L=uMoon>.5?uMd:uSun;float b=cd(p+normalize(L.xz+.001)*.16);float cv=smoothstep(.78-uCloud*.52,1.02-uCloud*.32,a);float lit=clamp(.5+(a-b)*2.6,0.,1.);vec3 q=mix(uCs,uCl,lit);q+=uGlow*pow(s,8.)*.5+uMoon*vec3(.5,.62,.85)*exp(-length(cross(d,uMd))*5.)*.25;q=mix(q,uHor,exp(-h*9.)*.75);c=mix(c,q,cv*.92*smoothstep(.012,.09,d.y));}
      c+=uFlash*exp(-h*2.);
      if(d.y<0.&&uStar<1.1)c=mix(uHor*.8,uHor*.25+uZen*.3,smoothstep(0.,-.2,d.y));
      gl_FragColor=vec4(c,1.);${OUTC}}` });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), mat); dome.frustumCulled = false; dome.renderOrder = -100; scene.add(dome);
  const L = new THREE.DirectionalLight(0xffffff, 1), tg = C3(...target); L.castShadow = true; L.shadow.mapSize.set(mapSize, mapSize); Object.assign(L.shadow.camera, { left: -box, right: box, top: box, bottom: -box, near: 1, far: 140 }); L.shadow.bias = -0.0004; L.shadow.normalBias = 0.03; L.shadow.radius = 4; L.target.position.copy(tg); scene.add(L, L.target);
  Object.assign(scene.userData, { exposure, toneMapping: THREE.ACESFilmicToneMapping, capShade: cap });
  let rt = null, key = "";
  const api = { dome, U, light: L, mood: null, set(a, b = a, x = 0, sun = null) {
    const A = SKY[a], B = SKY[b], m = (n) => A[n].map((v, i) => lerp(v, B[n][i], x)), q = (n) => lerp(A[n], B[n], x), kk = `${a}${b}${x.toFixed(3)}${sun ?? ""}`; if (kk === key) return api; key = kk;
    U.uSun.value.set(...(sun ?? m("sun"))).normalize(); for (const [u, n] of [["uZen", "zen"], ["uHor", "hor"], ["uGlow", "glow"], ["uCl", "cl"], ["uCs", "cs"]]) U[u].value.set(...m(n)); U.uDisc.value = q("disc"); U.uCloud.value = q("cloud"); U.uStar.value = q("star"); U.uMoon.value = q("moon");
    const l = m("light"), dir = q("moon") > 0.5 ? (ldir ? C3(...ldir) : U.uMd.value.clone()) : U.uSun.value.clone(); dir.y = Math.max(dir.y, 0.12); dir.normalize(); L.color.setRGB(l[0], l[1], l[2], THREE.LinearSRGBColorSpace); L.intensity = l[3] * (x > 0 && x < 1 && A.moon !== B.moon ? Math.min(1, Math.abs(q("moon") - 0.5) * 3) : 1); L.position.copy(tg).addScaledVector(dir, 60);
    if (q("env") > 0.01) { PM ??= new THREE.PMREMGenerator(renderer); const s = new THREE.Scene(); U.uBake.value = 1; s.add(dome); const n = PM.fromScene(s, 0, 0.1, 1000, { size: 128 }); scene.add(dome); U.uBake.value = 0; rt?.dispose(); rt = n; scene.environment = n.texture; scene.environmentIntensity = q("env"); }
    return api;
  } };
  return api.set(mood);
}

// ───────────────────────── terrain and sea ─────────────────────────
/** Land from a height function h(x, z) (0 = the water line). kind "beach" = photographed sand, "isle" = forest seen from the air. */
export function terrain(scene, h, { size = 40, seg = 260, cx = 0, cz = 0, kind = "beach", id = "aerial_beach_01", tile = 3, tint = 0xffffff, col = null, wet = 0.12, scale = 1, warp = 1 } = {}) {
  const g = new THREE.PlaneGeometry(2, 2, seg, seg).rotateX(-Math.PI / 2), p = g.attributes.position, uv = g.attributes.uv, cl = new Float32Array(p.count * 3); const w = (v) => Math.sign(v) * Math.abs(v) ** warp * size * 0.5;
  for (let i = 0; i < p.count; i++) { const x = cx + w(p.getX(i)), z = cz + w(p.getZ(i)); p.setXYZ(i, x, h(x, z), z); uv.setXY(i, x, z); const c = col ? col(x, z, p.getY(i)) : [1, 1, 1]; cl.set(c, i * 3); }
  g.setAttribute("color", new THREE.BufferAttribute(cl, 3)); g.computeVertexNormals();
  const isle = kind === "isle", m = isle ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }) : pbr(id, { tile, color: tint, vertexColors: true, normalScale: 0.55 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWp=position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vWp;${NOISE}`);
    if (isle) s.fragmentShader = s.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>\n vec2 q=vWp.xz*${(9 * scale).toFixed(2)};float cn=n2(q*5.)*.45+f2(q*13.)*.55,cb=f2(q*.7);diffuseColor.rgb*=.5+.55*cn+.5*cb;float sh=smoothstep(.035,.006,vWp.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.62,.45)*(.8+.4*cn),sh);`).replace("#include <normal_fragment_maps>", "vec3 bn=vec3(n2(q*9.+.4)-n2(q*9.-.4),0.,n2(q.yx*9.+5.4)-n2(q.yx*9.+4.6));normal=normalize(normal+(viewMatrix*vec4(bn*.42*(1.-sh),0.)).xyz);");
    else s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", `vec4 t1=texture2D(map,vMapUv),t2=texture2D(map,vMapUv*.31+.4);diffuseColor.rgb*=t1.rgb*mix(vec3(1.),t2.rgb/max(.12,dot(t2.rgb,vec3(.333))),.4);float wt=smoothstep(${wet.toFixed(3)},${(wet * 0.25).toFixed(3)},vWp.y+.03*(n2(vWp.xz*1.3)-.5));diffuseColor.rgb*=mix(1.,.5,wt);diffuseColor.rgb*=.82+.36*f2(vWp.xz*.6);`).replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.24,wt*.8);");
  };
  m.customProgramCacheKey = () => `terr${kind}${wet}${scale}`; const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.castShadow = isle; scene.add(o); return o;
}
/** The sea over a height function: turquoise where shallow, foam where it breaks. unit = metres of the biggest wave length. */
export function sea(scene, h, { area = 60, cx = 0, cz = 0, res = 320, size = 1600, unit = 7, amp = 1, dir = 1.2, deep = [0.004, 0.03, 0.06], mid = [0.01, 0.14, 0.2], shal = [0.12, 0.42, 0.4], fall = 0.6, clear = 0.5, foam = 1, reach = 1, bright = 1, hor = null, seg = 220 } = {}) {
  const D = new Uint16Array(res * res); for (let j = 0; j < res; j++) for (let i = 0; i < res; i++) D[j * res + i] = THREE.DataUtils.toHalfFloat(h(cx + ((i + 0.5) / res - 0.5) * area, cz + ((j + 0.5) / res - 0.5) * area));
  const dt = new THREE.DataTexture(D, res, res, THREE.RedFormat, THREE.HalfFloatType); dt.minFilter = dt.magFilter = THREE.LinearFilter; dt.needsUpdate = true;
  const g = new THREE.PlaneGeometry(2, 2, seg, seg).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const f = (v) => Math.sign(v) * (Math.abs(v) * area * 0.5 * 0.35 + Math.abs(v) ** 5 * size); p.setXYZ(i, cx + f(p.getX(i)), 0, cz + f(p.getZ(i))); }
  const V = (a) => ({ value: C3(...a) }), F = (v) => ({ value: v }), U = { uT: T, uD: { value: dt }, uA: { value: new THREE.Vector4(cx, cz, area, 0) }, uDeep: V(deep), uMid: V(mid), uShal: V(shal), uFall: F(fall), uClear: F(clear), uFoam: F(foam), uUnit: F(unit), uAmp: F(amp), uDir: F(dir), uReach: F(reach), uBright: F(bright), uHz: V([0, 0, 0]), uHzO: F(0) };
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.08, metalness: 0, ior: 1.33, transparent: true });
  const W = `uniform sampler2D uD;uniform vec4 uA;uniform float uT,uUnit,uAmp,uDir,uReach;varying vec3 vWp;
   float hgt(vec2 p){vec2 u=(p-uA.xy)/uA.z+.5;return texture2D(uD,clamp(u,.002,.998)).r;}
   vec3 wav(vec2 p,float dist){vec3 r=vec3(0.);float l=uUnit,a=uUnit*.0062*uAmp;vec2 q=p+.5*uUnit*vec2(n2(p/uUnit*.4),n2(p/uUnit*.4+7.));for(int i=0;i<8;i++){float an=uDir+sin(float(i)*2.4+.6)*(.35+.12*float(i));vec2 d=vec2(cos(an),sin(an));float kk=6.2832/l,w=sqrt(9.8*kk)*.75;float v=clamp(l*480./dist-.4,0.,1.);float ph=dot(q,d)*kk-w*uT+float(i)*1.7;float e=exp(sin(ph)-1.)*a*v;r+=vec3(e,e*kk*cos(ph)*d);l*=.63;a*=.66;}return r;}`;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${NOISE}${W}`).replace("#include <begin_vertex>", "vec3 transformed=position;{float sd=smoothstep(0.,-.8*uReach,hgt(position.xz));transformed.y+=wav(position.xz,length(position-cameraPosition)+1.).x*sd;}vWp=transformed;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${NOISE}${W}uniform vec3 uDeep,uMid,uShal,uHz;uniform float uFall,uClear,uFoam,uBright,uHzO;`)
      .replace("#include <color_fragment>", `vec2 P=vWp.xz;float ds=length(vWp-cameraPosition);float lap=.045*uReach*sin(uT*1.15+n2(P/uUnit*.9)*6.);float dep=-hgt(P)+lap+vWp.y;if(dep<0.)discard;
       vec3 body=mix(uDeep,uMid,exp(-dep*uFall*.45));body=mix(body,uShal,exp(-dep*uFall*2.));body*=.86+.28*f2(P/uUnit*.8);
       float fn=f2(P/uUnit*5.+vec2(uT*.12,0.)),fc=f2(P/uUnit*19.-vec2(0.,uT*.2));float bd=fract(dep*1.15/uReach+uT*.16+n2(P/uUnit*.55)*.7);
       float br=smoothstep(.62,.95,bd)*(1.-smoothstep(.955,1.,bd))*smoothstep(1.5*uReach,.15*uReach,dep)*smoothstep(.42,.62,fn);
       float ed=smoothstep(.1*uReach,.0,dep)*smoothstep(.3,.55,fc+.12);float fo=clamp((br*1.1+ed)*uFoam*smoothstep(.28,.62,fc+br*.25),0.,1.);
       diffuseColor.rgb=mix(body*uBright,vec3(.86,.9,.92),fo);diffuseColor.a=max(fo,smoothstep(0.,uClear,dep)*.985+.0);`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=mix(mix(.07,.24,smoothstep(uUnit*2.,uUnit*40.,ds)),.9,fo);")
      .replace("#include <normal_fragment_maps>", `{vec3 w=wav(P,ds);float rr=exp(-ds/uUnit*.12)*.9;vec2 pr=mat2(.83,.56,-.56,.83)*P,a=pr/uUnit*13.+vec2(uT*.9,uT*.5)+f2(P/uUnit*4.)*2.,b=mat2(.5,.866,-.866,.5)*P/uUnit*31.-vec2(uT*1.3,-uT*.8);vec2 rp=vec2(0.);float rf=9.,wa=n2(P/uUnit*3.1)*5.+n2(P/uUnit*7.3+4.)*3.;for(int i=0;i<7;i++){float an=float(i)*2.4+.7;vec2 rd=vec2(cos(an),sin(an));rp+=rd*cos(dot(P/uUnit,rd)*rf+uT*(1.6+float(i)*.45)+wa*(1.+.25*float(i))+float(i)*1.9)*.034;rf*=1.37;}
       vec3 wn=normalize(vec3(-w.y*1.25-rp.x*rr*uAmp-(fc-.5)*fo*.5,1.,-w.z*1.25-rp.y*rr*uAmp));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.directSpecular*=.3;").replace("#include <opaque_fragment>", "outgoingLight=mix(outgoingLight,uHz,uHzO*smoothstep(uUnit*14.,uUnit*110.,ds));\n#include <opaque_fragment>");
  };
  m.customProgramCacheKey = () => "sea54"; const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.frustumCulled = false; o.renderOrder = 2; scene.add(o);
  return { mesh: o, U, haze: (c, a) => { c.isColor ? U.uHz.value.set(c.r, c.g, c.b) : U.uHz.value.copy(c); U.uHzO.value = a; } };
}

// ───────────────────────── the Earth ─────────────────────────
const CITY = "72.8,19,3;77.2,28.6,3;88.4,22.6,3;80.3,13,2.4;77.6,13,2.4;78.5,17.4,2.2;72.6,23,2;73.9,18.5,1.8;76.9,11,1.3;78.1,9.9,1.2;76.3,10,1.4;79.9,6.9,1.3;80.9,26.8,1.6;75.8,26.9,1.6;85.1,25.6,1.5;79.1,21.1,1.4;83.3,17.7,1.3;74.3,31.5,2.4;67,24.9,2.6;73,33.6,1.8;90.4,23.8,2.6;96.2,16.9,1.5;100.5,13.7,2.6;101.7,3.1,2;103.8,1.35,2.2;106.8,-6.2,2.8;112.7,-7.3,1.8;121,14.6,2.5;106.7,10.8,2.2;105.8,21,1.8;114.1,22.4,2.8;113.3,23.1,3;121.5,31.2,3.2;116.4,39.9,3;117.2,39.1,2;104,30.6,2.2;106.5,29.5,2;114.3,30.6,2;108.9,34.3,1.8;120.4,36.1,1.6;123.4,41.8,1.7;126.6,45.8,1.3;127,37.5,3;129,35.2,2;139.7,35.7,3.6;135.5,34.7,3;136.9,35.2,2.4;130.4,33.6,1.8;141.3,43,1.5;140.9,38.3,1.2;132.4,34.4,1.2;121.5,25,2;120.3,22.6,1.5;151.2,-33.9,2.3;145,-37.8,2.2;153,-27.5,1.8;115.9,-32,1.5;138.6,-34.9,1.3;174.8,-36.9,1.7;174.8,-41.3,1.1;172.6,-43.5,1.1;175.3,-37.8,.7;170.5,-45.9,.6;55.3,25.2,2.3;51.4,35.7,2.5;44.4,33.3,2;46.7,24.7,2.2;39.2,21.5,1.7;47.9,29.3,1.7;51.5,25.3,1.7;31.2,30,3;29,41,2.7;32.9,39.9,1.6;35,32,2;37.6,55.8,3;30.3,59.9,2;30.5,50.4,1.8;21,52.2,1.6;13.4,52.5,2;2.35,48.9,3;-.1,51.5,3;-3.7,40.4,2.3;2.2,41.4,1.8;12.5,41.9,1.9;9.2,45.5,2.2;4.5,51.8,2.6;7,51.4,2.6;11.6,48.1,1.6;16.4,48.2,1.6;19,47.5,1.4;23.7,38,1.6;-9.1,38.7,1.4;18,59.3,1.4;10.7,59.9,1.2;24.9,60.2,1.2;12.6,55.7,1.4;3.4,6.5,2.3;7.5,9,1.3;36.8,-1.3,1.4;28,-26.2,2.4;18.4,-33.9,1.5;31,-29.9,1.4;-7.6,33.6,1.6;3,36.8,1.5;10.2,36.8,1.2;38.7,9,1.1;15.3,-4.3,1.3;-74,40.7,3.5;-87.6,41.9,3;-118.2,34,3.2;-122.4,37.8,2.6;-122.3,47.6,1.9;-95.4,29.8,2.4;-96.8,32.8,2.5;-84.4,33.7,2.3;-80.2,25.8,2.4;-77,38.9,2.5;-71,42.4,2.1;-79.4,43.7,2.4;-73.6,45.5,1.9;-83,42.3,2;-104.9,39.7,1.7;-112,33.4,2;-115.1,36.2,1.6;-99.1,19.4,3;-103.3,20.7,1.7;-100.3,25.7,1.7;-46.6,-23.5,3;-43.2,-22.9,2.4;-58.4,-34.6,2.8;-70.7,-33.4,2;-77,-12,2.1;-74.1,4.7,2;-66.9,10.5,1.7;-38.5,-13,1.4;-34.9,-8,1.4;-47.9,-15.8,1.5;-51.2,-30,1.4;-157.8,21.3,1;69.2,41.3,1.4;76.9,43.2,1.2;60.6,56.8,1.2;82.9,55,1.2;104.3,52.3,.8;131.9,43.1,.9".split(";").map((s) => s.split(",").map(Number));
const TOWNS = [[79, 21, 8, 9, 1100], [82, 26, 8, 2.6, 700], [78, 11.5, 2.4, 3.4, 420], [72, 31, 4, 4, 240], [90, 24, 2, 2, 160], [114, 32, 8, 9, 1100], [8, 49, 15, 6, 1500], [-1.8, 52.5, 2, 2.5, 220], [12, 43, 4, 5, 220], [-84, 38, 11, 7, 1200], [-97, 34, 6, 6, 260], [-120, 37, 2.5, 5, 180], [137, 35.5, 3.6, 1.6, 380], [140.4, 38.5, 1.2, 3, 110], [131.5, 33.3, 1.6, 1.5, 100], [110, -7.3, 4, 0.8, 260], [31, 28.5, 1, 3, 160], [6, 7, 5, 3, 160], [-46, -21, 6, 5, 320], [-101, 20.5, 6, 3, 220], [102, 15, 5, 5, 260], [121, 14, 2, 4, 110], [45, 33, 9, 6, 240], [33, 39, 7, 2.5, 200], [42, 54, 15, 5, 420], [127.6, 36.5, 1.4, 1.6, 200], [120.7, 24, 0.7, 1.6, 90], [148, -35, 5, 4, 130], [28, -27, 5, 4, 150], [175.2, -38, 1.5, 2, 40], [171.5, -43.8, 2, 2, 24], [-62, -34, 5, 4, 140], [80.7, 7.3, 0.9, 1.4, 60]];
const ARID = [[5, 23, 24, 9, 1], [25, 23, 15, 9, 1], [-8, 21, 11, 8, 1], [47, 23, 12, 10, 1], [58, 32, 11, 7, 0.9], [71, 27, 5, 4, 0.8], [62, 41, 13, 6, 0.8], [83, 39, 9, 4, 1], [104, 42, 12, 5, 0.9], [127, -25, 14, 9, 1], [138, -28, 9, 7, 0.9], [20, -24, 7, 7, 0.8], [-112, 34, 9, 7, 0.8], [-104, 27, 5, 5, 0.7], [-69, -44, 4, 9, 0.7], [-70, -23, 2, 8, 1], [47, 6, 6, 7, 0.8], [-3, 39, 5, 3, 0.4], [77, 18, 5, 6, 0.32], [118, -25, 6, 6, 0.8]];
const HILL = [[88, 32, 14, 5, 1], [75, 36, 7, 4, 1], [80, 43, 9, 2, 0.8], [95, 50, 12, 4, 0.6], [50, 33, 9, 3, 0.7], [44, 42, 7, 2, 0.8], [10, 46, 6, 2, 0.9], [39, 9, 5, 5, 0.6], [36, -2, 3, 6, 0.4], [13, 64, 3, 7, 0.6], [60, 60, 2, 8, 0.5], [170.6, -43.7, 2.4, 2.2, 1], [138, 36.3, 2, 2, 0.8], [140, 64, 18, 7, 0.6], [142, -5, 7, 2, 0.8], [75.6, 13, 1.2, 6, 0.5], [-3, 32, 7, 2, 0.7], [29, -29, 3, 4, 0.5], [-80, 38, 5, 5, 0.3], ...Array.from({ length: 12 }, (_, i) => [-77 + Math.min(i, 5) * 1.5, 6 - i * 4.6, 3, 4, 1]), ...Array.from({ length: 9 }, (_, i) => [-106 - i * 2.8, 34 + i * 3.4, 6, 3.4, 0.8])];
const ISLE = [[-172.2, -13.75, 0.75, 0.32], [-170.7, -14.3, 0.35, 0.16], [-157.4, 1.87, 0.4, 0.3], [-176.48, 0.2, 0.16, 0.13], [-157.8, 21.4, 0.5, 0.35], [-149.4, -17.7, 0.5, 0.35], [57.5, -20.3, 0.5, 0.5], [55.5, -21.1, 0.5, 0.5], [73.5, 4.2, 0.2, 0.2], [-175.2, -21.2, 0.35, 0.25]];
const LAKE = [[51, 42, 2.6, 5.4], [-87, 44, 1, 2.6], [-83, 44.8, 1.4, 1.8], [-88, 47.6, 3, 0.9], [-81, 42.3, 2, 0.5], [33, -1, 1.7, 1.7], [108, 53.5, 1.2, 2.4], [59.5, 45, 0.9, 0.9], [29.8, -6.5, 0.4, 3], [34.6, -12, 0.4, 2.6], [-121, 65.8, 2, 0.8], [-114, 61.8, 2.6, 0.7]];
let EARTH = null;
function bakeEarth() {
  const W = 4096, H = 2048, cv = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; }, X = (l, w = W) => ((l + 180) / 360) * w, Y = (l, h = H) => ((90 - l) / 180) * h;
  const [a, A] = cv(W, H); A.fillStyle = "#000"; A.fillRect(0, 0, W, H); A.fillStyle = A.strokeStyle = "#fff"; A.lineWidth = 1.5; A.lineJoin = "round"; for (const r of LAND) { const wrap = r.every(([, y]) => Math.abs(y) < 40) && r.some(([x], i) => i && Math.abs(x - r[i - 1][0]) > 180); for (const s of wrap ? [0, -360] : [0]) { A.beginPath(); r.forEach(([x, y], i) => A[i ? "lineTo" : "moveTo"](X((wrap && x < 0 ? x + 360 : x) + s), Y(y))); A.closePath(); A.fill(); A.stroke(); } }
  const el = (c, [x, y, rx, ry], w, h) => { c.beginPath(); c.ellipse(X(x, w), Y(y, h), (rx / 360) * w, (ry / 180) * h, 0, 0, 7); c.fill(); }; for (const e of ISLE) el(A, e, W, H); A.fillStyle = "#000"; for (const e of LAKE) el(A, e, W, H);
  const [b, B] = cv(W, H), [d, D] = cv(W, H); B.globalCompositeOperation = "lighter"; for (const [px, tint] of [[1.6, "#f00"], [13, "#0f0"], [70, "#00f"]]) { D.globalCompositeOperation = "source-over"; D.filter = `blur(${px}px)`; for (const o of [-W, W, 0]) D.drawImage(a, o, 0); D.filter = "none"; D.globalCompositeOperation = "multiply"; D.fillStyle = tint; D.fillRect(0, 0, W, H); B.drawImage(d, 0, 0); }
  const w2 = 1024, h2 = 512, [e, E] = cv(w2, h2); E.fillStyle = "#000"; E.fillRect(0, 0, w2, h2); E.globalCompositeOperation = "lighter"; for (const [L, c] of [[ARID, "255,0,0"], [HILL, "0,255,0"]]) for (const [x, y, rx, ry, s] of L) { E.save(); E.translate(X(x, w2), Y(y, h2)); E.scale((rx / 360) * w2 * 1.5, (ry / 180) * h2 * 1.5); const g = E.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${c},${s})`); g.addColorStop(0.35, `rgba(${c},${s * 0.8})`); g.addColorStop(0.7, `rgba(${c},${s * 0.28})`); g.addColorStop(1, `rgba(${c},0)`); E.fillStyle = g; E.fillRect(-1, -1, 2, 2); E.restore(); }
  D.globalCompositeOperation = "source-over"; D.fillStyle = "#000"; D.fillRect(0, 0, W, H); D.globalCompositeOperation = "lighter"; const R = rnd(54), dot = (x, y, r, o) => { const g = D.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,255,${o})`); g.addColorStop(0.35, `rgba(255,255,255,${o * 0.4})`); g.addColorStop(1, "rgba(255,255,255,0)"); D.fillStyle = g; D.fillRect(x - r, y - r, r * 2, r * 2); }, gs = () => (R() + R() + R() - 1.5) / 0.75;
  for (const [x, y, s] of CITY) { dot(X(x), Y(y), 2.6 + s * 2.7, 0.95); for (let i = 0; i < s * 14; i++) dot(X(x + gs() * s * 0.55), Y(y + gs() * s * 0.42), 1.6 + R() * 2, 0.5); } for (const [x, y, rx, ry, n] of TOWNS) for (let i = 0; i < n; i++) dot(X(x + gs() * rx), Y(y + gs() * ry), 1.3 + R() * R() * 3.2, 0.22 + R() * 0.4);
  const tx = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; }, U = { uM: { value: tx(b) }, uC: { value: tx(e) }, uL: { value: tx(d) } };
  const pass = (w, h, body) => {
    const rt = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 8, wrapS: THREE.RepeatWrapping }), m = new THREE.ShaderMaterial({ uniforms: U, depthTest: false, toneMapped: false, vertexShader: "varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: `precision highp float;varying vec2 vU;uniform sampler2D uM,uC,uL;${NOISE}
      vec3 sph(vec2 u){float o=u.x*6.28318530718,a=(u.y-.5)*3.14159265359;return vec3(-cos(o)*cos(a),sin(a),sin(o)*cos(a));}
      vec3 spin(vec3 p,vec3 c,float r,float s){float d=distance(p,c),a=s*exp(-d*d/(r*r));return p*cos(a)+cross(c,p)*sin(a)+c*dot(c,p)*(1.-cos(a));}
      vec3 ll(float lo,float la){lo=radians(lo);la=radians(la);return vec3(cos(la)*cos(lo),sin(la),-cos(la)*sin(lo));}
      ${body}` }), s = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), old = renderer.getRenderTarget(); q.frustumCulled = false; s.add(q); renderer.setRenderTarget(rt); renderer.render(s, new THREE.Camera()); renderer.setRenderTarget(old); m.dispose(); return rt.texture;
  };
  const map = pass(6144, 3072, `
    float hh(vec3 P,float mo){float r=1.-abs(n3(P*26.)*2.-1.),r2=1.-abs(n3(P*61.+3.)*2.-1.),r3=1.-abs(n3(P*140.+5.)*2.-1.);return mo*(r*r*.55+r2*r2*.3+r3*r3*.15)+.08*fb3(P*50.);}
    void main(){vec3 P=sph(vU);float lat=(vU.y-.5)*180.,al=abs(lat);vec2 w=vec2(fb3(P*95.)-.5,fb3(P*95.+17.)-.5)*vec2(.0019,.0038)+vec2(n3(P*420.)-.5,n3(P*420.+7.)-.5)*vec2(.0005,.001);
      vec3 m=texture2D(uM,vU+w).rgb;float land=smoothstep(.36,.62,m.r);vec3 c=texture2D(uC,vU+w*4.).rgb;float n=fb(P*9.),nf=fb(P*48.),nd=n3(P*260.)*.5+n3(P*520.)*.5;
      float ar=clamp(c.r*1.15+(n-.5)*.9*smoothstep(.05,.3,c.r),0.,1.),mo=c.g;
      vec3 rain=vec3(.035,.072,.026),grass=vec3(.115,.128,.058),dry=vec3(.27,.22,.11),des=mix(vec3(.5,.36,.2),vec3(.62,.5,.32),nf),temp=vec3(.09,.115,.05),bor=vec3(.05,.075,.045);
      float wetT=smoothstep(19.,5.,al+(n-.5)*16.);vec3 g=mix(mix(dry,grass,smoothstep(.35,.62,n+.1)),rain,wetT);g=mix(g,mix(temp,dry*.8,smoothstep(.5,.75,nf)),smoothstep(24.,36.,al));g=mix(g,bor,smoothstep(46.,56.,al));des=mix(des,mix(vec3(.36,.2,.1),vec3(.42,.36,.27),nd),smoothstep(.45,.68,fb(P*14.+6.))*.75)*(.62+.62*fb(P*7.+2.));g=mix(g,dry,smoothstep(.06,.4,ar)*.8);g=mix(g,des,smoothstep(.25,.85,ar));g*=.78+.45*nf;g*=.86+.28*nd;
      float H0=hh(P,mo),H1=hh(normalize(P+vec3(.0016,.0012,-.0008)),mo);g=mix(g,vec3(.23,.19,.14)*(.7+.6*nf),smoothstep(.1,.4,mo*H0*1.4));g*=clamp(1.+(H0-H1)*7.,.45,1.7);
      float sn=smoothstep(47.,60.,lat+(n-.5)*22.+m.b*7.-6.)*step(0.,lat);sn=max(sn,smoothstep(-62.,-66.,lat));sn=max(sn,smoothstep(.62,.8,mo*H0*1.25+.012*(al-28.)));float gl=smoothstep(.36,.26,distance(P,ll(-41.,73.)));sn=max(sn,gl);
      g=mix(g,vec3(.78,.83,.9)*(.82+.25*nf),sn*.93);
      float sh=smoothstep(.02,.5,m.g);vec3 o=mix(vec3(.0035,.016,.05),vec3(.006,.03,.075),fb(P*4.));o=mix(o,vec3(.02,.13,.16),sh*sh*.8);o=mix(o,vec3(.05,.26,.26),smoothstep(.45,.62,m.g)*.55*smoothstep(38.,22.,al));
      float ice=smoothstep(72.,80.,lat+(n-.5)*14.)+smoothstep(-67.,-72.,lat+(nf-.5)*8.);o=mix(o,vec3(.72,.8,.88)*(.75+.35*nf),clamp(ice,0.,1.));
      gl_FragColor=vec4(sqrt(mix(o,g,land)),land);}`);
  const aux = pass(4096, 2048, `
    void main(){vec3 P=sph(vU);float lat=(vU.y-.5)*180.,al=abs(lat);vec3 q=P;q=spin(q,ll(-150.,38.),.24,3.2);q=spin(q,ll(-140.,-45.),.24,-3.4);q=spin(q,ll(158.,-52.),.2,-3.);q=spin(q,ll(60.,-42.),.24,-3.2);q=spin(q,ll(-30.,52.),.24,3.2);q=spin(q,ll(165.,42.),.2,3.);q=spin(q,ll(95.,-14.),.12,-4.);
      vec3 u=q*vec3(1.,1.7,1.);vec3 wv=vec3(fb3(u*3.1),fb3(u*3.1+5.),fb3(u*3.1+11.))-.5;float a=fb(u*3.4+wv*2.3),b=fb(u*13.+wv*5.+a*2.),e=n3(u*150.+b*8.)*.5+n3(u*310.)*.5;
      float bi=.17*exp(-pow((lat+5.)/8.,2.))+.17*exp(-pow((al-52.)/14.,2.))-.13*exp(-pow((al-24.)/9.,2.));
      bi-=.3*exp(-pow(distance(P,ll(79.,20.))/.27,2.));bi-=.2*exp(-pow(distance(P,ll(138.,36.))/.16,2.));bi-=.22*exp(-pow(distance(P,ll(173.,-41.))/.16,2.));bi-=.2*exp(-pow(distance(P,ll(-172.,-8.))/.2,2.));bi-=.12*exp(-pow(distance(P,ll(100.,22.))/.5,2.));
      float cl=smoothstep(.5,.86,a*.7+b*.42+bi+(e-.5)*.1);float land=smoothstep(.3,.6,texture2D(uM,vU).r);float L=texture2D(uL,vU+vec2(n3(P*300.)-.5,n3(P*300.+9.)-.5)*vec2(.0007,.0014)).r*land;L*=.55+.9*n3(P*650.);
      gl_FragColor=vec4(cl,L,b,1.);}`);
  for (const u of Object.values(U)) u.value.dispose(); for (const c of [a, b, d, e]) c.width = c.height = 1; return { map, aux };
}
/** lat, lon → a point on the turning Earth (radius r), in its own space. */
export const onEarth = (lat, lon, r = 1) => { const p = (lat * Math.PI) / 180, l = (lon * Math.PI) / 180; return new V3(r * Math.cos(p) * Math.cos(l), r * Math.sin(p), -r * Math.cos(p) * Math.sin(l)); };
/**
 * The Earth in space (radius 1, at the origin; one shared set). The sun stands behind it (January: over 23° south), so +z is
 * where it is midnight. show({ lon, date, line, night }): lon = the place that has midnight now (it turns to +z); east of it
 * it is already 1 January, west of it (up to the date line) still 31 December.
 */
export function space() {
  if (EARTH) return EARTH;
  const scene = new THREE.Scene(), sky = heaven(scene, "space", { cap: 0.2, seed: 3 }); sky.light.castShadow = false; const { map, aux } = bakeEarth(), sun = C3(0, -0.39, -0.92).normalize();
  const U = { uT: T, uMap: { value: map }, uAux: { value: aux }, uSun: { value: sun }, uLon: { value: 78 }, uDate: { value: 1 }, uLine: { value: 1 }, uNight: { value: 1 }, uCl: { value: 1 } }, VS = "varying vec2 vU;varying vec3 vN,vP,vO;void main(){vU=uv;vO=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}";
  const globe = new THREE.Mesh(new THREE.SphereGeometry(1, 192, 128), new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: `varying vec2 vU;varying vec3 vN,vP,vO;uniform sampler2D uMap,uAux;uniform vec3 uSun;uniform float uT,uLon,uDate,uLine,uNight,uCl;${NOISE}
    void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);vec4 m=texture2D(uMap,vU);vec3 al=m.rgb*m.rgb;al*=.8+.4*n3(vO*330.);vec2 cu=vU+vec2(uT*.0004,0.);vec3 ax=texture2D(uAux,cu).rgb;float cl=clamp(ax.r*uCl,0.,1.),lt=texture2D(uAux,vU).g;float cs=texture2D(uAux,cu+vec2(.0014,-.0012)).r*uCl;
      float nl=dot(N,uSun),day=smoothstep(-.09,.2,nl),li=max(nl,0.);vec3 sc=mix(vec3(1.,.42,.16),vec3(1.,.96,.9),smoothstep(0.,.3,nl))*2.5;
      vec3 c=al*(sc*li*(1.-.55*cs)+vec3(.05,.08,.13)*day);
      float oc=1.-m.a;vec3 H=normalize(V+uSun);float nh=max(dot(N,H),0.);c+=oc*day*sc*(pow(nh,220.)*.7+pow(nh,28.)*.09)*(1.-cl);
      vec3 mo=vec3(.42,.6,1.)*.62*uNight;float fr=max(dot(N,V),0.);vec3 nc=(al*1.35*vec3(1.35,1.12,.86)+vec3(.004,.007,.012))*mo*(.35+.65*fr);nc+=oc*mo*pow(max(dot(N,normalize(V+vec3(-.35,.5,1.))),0.),60.)*.05;c+=nc*(1.-day);
      vec3 cc=vec3(.95)*(sc*pow(max(nl+.06,0.),.8)*.95+vec3(.06,.09,.14)*day)+mo*.2*(.4+.6*fr)*(1.-day);cc*=.72+.5*ax.b;c=mix(c,cc,cl*.9);
      float lo=vU.x*360.-180.,la=(vU.y-.5)*3.14159;float tw=.88+.12*sin(uT*9.+h31(floor(vO*160.))*40.);vec3 lg=vec3(1.,.66,.3)*lt*lt*3.2*tw+vec3(1.,.5,.18)*lt*.35;c+=lg*(1.-day)*(1.-cl*.75);
      float jan=smoothstep(-.4,.4,lo-uLon);vec3 dk=c*vec3(.5,.58,.8);vec3 br=c*vec3(1.2,1.1,.98)+vec3(.05,.03,.004)*(.4+.6*fr)*(1.-day);c=mix(c,mix(dk,br,jan),uDate);
      float dl=mod(lo-uLon+540.,360.)-180.;float x=abs(dl)*cos(la);c+=uLine*(vec3(1.,.86,.5)*exp(-x*x/.09)*3.2+vec3(1.,.62,.18)*(exp(-x*1.1)*.5+exp(-x*.24)*.1));
      float rim=pow(1.-fr,3.2);float ad=smoothstep(-.32,.35,nl);vec3 at=mix(vec3(1.,.36,.12),vec3(.25,.55,1.),smoothstep(-.18,.18,nl));c=mix(c,at*1.5*ad,clamp(rim*ad*.95,0.,1.));c+=vec3(.05,.13,.3)*pow(1.-fr,4.)*.55*uNight;
      gl_FragColor=vec4(c,1.);${OUTC}}` }));
  const air = new THREE.Mesh(new THREE.SphereGeometry(1.045, 128, 96), new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fragmentShader: `varying vec3 vN,vP;uniform vec3 uSun;uniform float uNight;void main(){vec3 V=normalize(cameraPosition-vP),N=normalize(vP);vec3 cp=cross(vP,V);float b=length(cp);float a=exp(-(b-1.)*95.)*step(.99,b);float nl=dot(N,uSun);float ad=smoothstep(-.4,.3,nl);vec3 c=mix(vec3(1.,.4,.14),vec3(.28,.58,1.),smoothstep(-.22,.16,nl))*ad*1.7+vec3(.06,.16,.36)*.6*uNight;gl_FragColor=vec4(c*a,1.);${OUTC}}` }));
  const spin = G(); spin.add(globe); scene.add(spin, air);
  const ring = tex(256, 256, (c) => { for (const [r, w, a] of [[34, 34, 1], [92, 16, 1]]) { c.globalAlpha = a; c.strokeStyle = "#fff"; c.lineWidth = w; c.beginPath(); c.arc(128, 128, r - w / 2 + 8, 0, 7); c.stroke(); } });
  /** A glowing target on the ground at lat, lon. set(v, t): v = 0 … 1 shown. */
  const mark = (lat, lon, color = 0xffffff, s = 0.075) => { const g = G(), mk = () => new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ring, color, transparent: true, depthWrite: false, toneMapped: false })), a = mk(), b = mk(); g.add(a, b); g.position.copy(onEarth(lat, lon, 1.004)); g.lookAt(g.position.clone().multiplyScalar(2)); spin.add(g); return { group: g, set(v, t) { g.visible = v > 0.01; a.scale.setScalar(s * v); const u = (t * 0.9) % 1; b.scale.setScalar(s * v * (1 + u * 1.8)); b.material.opacity = (1 - u) * 0.7 * v; } }; };
  EARTH = { scene, spin, globe, U, sky, mark, marks: [], show({ lon, turn = lon, date = 1, line = 1, night = 1, clouds = 1 }) { spin.rotation.y = -Math.PI / 2 - (turn * Math.PI) / 180; let l = ((lon + 180) % 360 + 360) % 360 - 180; if (lon <= -179.99 && lon > -181) l = -180; U.uLon.value = l; U.uDate.value = date; U.uLine.value = line; U.uNight.value = night; U.uCl.value = clouds; spin.updateMatrixWorld(true); } };
  return EARTH;
}
/** The international date line near Samoa (schematic), a dashed glowing line on the Earth. */
export function dateLine(parent) {
  const P = [[70, -169], [62, -174], [52, 172], [46, 180], [20, 180], [2, 180], [1, -168], [6, -152], [-9, -150], [-11, -160], [-9.5, -168], [-13, -171.4], [-16, -171.4], [-22, -172.4], [-44, -172.6], [-50, 180], [-62, 180]], g = G(), m = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true }), pts = []; for (let i = 0; i < P.length - 1; i++) { const a = onEarth(...P[i]), b = onEarth(...P[i + 1]), n = Math.ceil(a.distanceTo(b) / 0.012); for (let j = 0; j < n; j++) pts.push(a.clone().lerp(b, j / n).normalize().multiplyScalar(1.003)); }
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), m, Math.floor(pts.length / 1)), o = new THREE.Object3D(); pts.forEach((p, i) => { o.position.copy(p); o.scale.setScalar(i % 5 < 3 ? 0.0052 : 0.0001); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.frustumCulled = false; g.add(im); parent.add(g); return { group: g, material: m };
}

// ───────────────────────── fireworks ─────────────────────────
/** 3D fireworks: list = [{ p: [x, y, z], t, c: [r, g, b], r, up?, rise? }]. All in one mesh; at(t) also returns the flash light. */
export function fireworks3(list, { n = 170, trail = 9, size = 0.05, power = 1, life = 2.1 } = {}) {
  const N = list.length * n * trail + list.length * 26, A = (s) => new Float32Array(N * s), pos = A(3), dir = A(3), col = A(3), up = A(3), q = A(4); let i = 0; const R = rnd(77);
  list.forEach((b) => { const u = b.up ?? [0, 1, 0]; for (let a = 0; a < n; a++) { const z = 1 - (2 * (a + 0.5)) / n, ph = a * 2.39996, s = Math.sqrt(1 - z * z), f = 0.86 + R() * 0.2, w = R(); for (let j = 0; j < trail; j++, i++) { pos.set(b.p, i * 3); dir.set([s * Math.cos(ph) * f * b.r, z * f * b.r, s * Math.sin(ph) * f * b.r], i * 3); up.set(u, i * 3); const m = w > 0.82 ? [1, 0.95, 0.8] : b.c; col.set(m, i * 3); q.set([b.t, j / trail, R(), 0], i * 4); } } for (let j = 0; j < 26; j++, i++) { pos.set(b.p, i * 3); dir.set([0, 0, 0], i * 3); up.set(u, i * 3); col.set([1, 0.7, 0.35], i * 3); q.set([b.t, j / 26, R(), b.rise ?? b.r * 2.4], i * 4); } });
  const g = new THREE.BufferGeometry(); for (const [k2, a, s] of [["position", pos, 3], ["aD", dir, 3], ["color", col, 3], ["aU", up, 3], ["aQ", q, 4]]) g.setAttribute(k2, new THREE.BufferAttribute(a, s));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: T, uPx: { value: 1 }, uS: { value: size }, uP: { value: power }, uLf: { value: life } },
    vertexShader: `attribute vec3 aD,aU,color;attribute vec4 aQ;uniform float uT,uPx,uS,uLf;varying vec3 vC;void main(){float t=uT-aQ.x;vec3 p=position;float a=0.,sz=uS;float R=max(length(aD),aQ.w*.4);
      if(aQ.w>0.){float u=t+.75-aQ.y*.1;if(t<.02&&u>0.&&t>-.75){float e=1.-pow(1.-u/.75,2.);p-=aU*aQ.w*(1.-e);a=(1.-aQ.y)*.8;sz*=.6;}}
      else{float u=t-aQ.y*.2*(.4+t);if(t>0.&&t<uLf&&u>0.){p+=aD*(1.-exp(-2.9*u))*1.06-aU*R*.17*u*u;a=pow(1.-aQ.y,1.6)*pow(1.-t/uLf,1.1);a*=t>1.1?.45+.55*step(.45,fract(aQ.z*7.+t*(5.+aQ.z*4.))):1.;a+=exp(-t*14.)*1.5*step(aQ.y,.01);}}
      vC=color*a;vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=a>.003?max(1.6,sz*length(modelMatrix[0].xyz)*(1.-.55*aQ.y)*uPx/-v.z):0.;if(a<.003)gl_Position=vec4(9.,9.,9.,1.);}`,
    fragmentShader: `varying vec3 vC;uniform float uP;void main(){float r=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-r);a=a*a;gl_FragColor=vec4((vC*vC*a*2.1+vC*a*.35+vec3(1.)*max(max(vC.r,vC.g),vC.b)*pow(a,6.)*.55)*uP,1.);${OUTC}}` });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 5; o.onBeforeRender = (r, s, cam) => { m.uniforms.uPx.value = renderer.domElement.height * 0.5 * cam.projectionMatrix.elements[5]; m.uniformsNeedUpdate = true; };
  /** lamps: the lights that the bursts throw on the land and the sea. */
  return { mesh: o, lamps: (scene, n2 = 3, p = 60, reach = 60) => { const L = Array.from({ length: n2 }, () => { const l = new THREE.PointLight(0xffffff, 0, reach, 1.4); scene.add(l); return l; }); return (t) => { const on = list.filter((b) => t > b.t && t < b.t + 1.6).sort((a, b) => b.t - a.t); L.forEach((l, j) => { const b = on[j]; l.intensity = b ? p * Math.exp(-(t - b.t) * 2.2) * Math.min(1, (t - b.t) * 20 + 0.2) : 0; if (b) { l.position.set(...b.p); l.color.setRGB(b.c[0] * 0.8 + 0.2, b.c[1] * 0.8 + 0.2, b.c[2] * 0.8 + 0.2); } }); }; } };
}
export const FIRE = [[1, 0.62, 0.16], [1, 0.16, 0.2], [0.2, 0.62, 1], [0.24, 1, 0.42], [1, 0.3, 0.85], [1, 0.86, 0.5]];

// ───────────────────────── plants ─────────────────────────
const buf = (g, o, idx) => { for (const [n, a, s] of o) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); if (idx) g.setIndex(idx); return g; };
/** A tube of changing thickness along a curve. rad(u), bump(u, a) adds knots and rings. */
function limb(points, rad, { n = 80, m = 18, rep = [3, 6], bump = () => 0, flat = 1 } = {}) {
  const c = new THREE.CatmullRomCurve3(points.map((p) => C3(...p))), fr = c.computeFrenetFrames(n, false), pos = [], uv = [], idx = [];
  for (let i = 0; i <= n; i++) { const u = i / n, p = c.getPointAt(u); for (let j = 0; j <= m; j++) { const a = (j / m) * Math.PI * 2, r = rad(u) * (1 + bump(u, a)), x = Math.cos(a) * r, y = Math.sin(a) * r * flat; pos.push(p.x + fr.normals[i].x * x + fr.binormals[i].x * y, p.y + fr.normals[i].y * x + fr.binormals[i].y * y, p.z + fr.normals[i].z * x + fr.binormals[i].z * y); uv.push((j / m) * rep[0], u * rep[1]); if (i < n && j < m) { const q = i * (m + 1) + j; idx.push(q, q + 1, q + m + 1, q + 1, q + m + 2, q + m + 1); } } }
  const g = buf(new THREE.BufferGeometry(), [["position", pos, 3], ["uv", uv, 2]], idx); g.computeVertexNormals(); return g;
}
const LEAF = { uBack: { value: 0.2 }, uWind: { value: 1 } };
/** wind = how hard it blows; back = light shining through the leaves. */
export const air = (wind = 1, back = 0.2) => { LEAF.uWind.value = wind; LEAF.uBack.value = back; };
const leafMat = (o = {}, tuft = false) => {
  const m = new THREE.MeshPhysicalMaterial({ specularIntensity: 0.22, vertexColors: true, side: THREE.DoubleSide, roughness: 0.82, ...o });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, LEAF, { uT: T }); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 aFx;uniform float uT,uWind;").replace("#include <begin_vertex>", tuft
    ? "vec3 transformed=position;{vec3 o=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float g=sin(uT*2.1+o.x*.8+o.z*.5)*.6+sin(uT*4.7+o.x*2.3+aFx.y)*.3+.55;transformed.x+=g*aFx.x*aFx.x*.2*uWind;transformed.y-=abs(g)*aFx.x*aFx.x*.05*uWind;}"
    : "vec3 transformed=position;{float f=aFx.x*aFx.x*uWind;transformed+=vec3(sin(uT*1.25+aFx.y)*.26+.12,sin(uT*1.9+aFx.y*1.7)*.17,cos(uT*1.05+aFx.y)*.2)*f;transformed.y+=sin(uT*6.5+position.x*4.+position.z*3.)*.03*aFx.z*uWind;}");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uBack;").replace("#include <emissivemap_fragment>", "totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.1,1.,.45)*uBack;"); };
  m.customProgramCacheKey = () => `leaf${tuft}`; return m;
};
const PALM = {};
function palmParts(seed, h, lean) {
  const R = rnd(seed), pos = [], nor = [], col = [], fx = [], idx = [], c1 = new THREE.Color(), UP = C3(0, 1, 0), N = 27, top = C3(lean, h, 0);
  const strip = (P, S, W, c, F) => { const o = pos.length / 3; for (let i = 0; i < P.length; i++) { const t = C3().subVectors(P[Math.min(i + 1, P.length - 1)], P[Math.max(0, i - 1)]).normalize(), n = C3().crossVectors(t, S[i]).normalize(); if (n.y < 0) n.negate(); n.y += 0.25; n.normalize(); for (const e of [-1, 1]) { pos.push(P[i].x + S[i].x * W[i] * e, P[i].y + S[i].y * W[i] * e, P[i].z + S[i].z * W[i] * e); nor.push(n.x, n.y, n.z); col.push(...c(i / (P.length - 1))); fx.push(...F(i / (P.length - 1))); } if (i) idx.push(o + i * 2 - 2, o + i * 2 - 1, o + i * 2, o + i * 2 - 1, o + i * 2 + 1, o + i * 2); } };
  for (let i = 0; i < N; i++) {
    const old = i / (N - 1), dead = i > N - 4, az = i * 2.39996 + (R() - 0.5) * 0.5, e = dead ? -0.95 - R() * 0.3 : lerp(1.32, -0.28, old ** 0.8) + (R() - 0.5) * 0.16, bend = dead ? 0.45 : lerp(0.75, 1.45, R() * 0.5 + old * 0.5), L = (i < 3 ? 2.6 : 3.7 + R() * 0.8) * (h / 7) ** 0.4, n = 26, P = [top.clone().add(C3(Math.cos(az) * 0.12, 0.05, Math.sin(az) * 0.12))], TT = [], tw = (R() - 0.5) * 0.7, side = C3(-Math.sin(az), 0, Math.cos(az)), ph = R() * 6.28, yaw = (R() - 0.5) * 0.35;
    for (let j = 0; j <= n; j++) { const s = j / n, p = e - bend * s ** 1.45, a2 = az + yaw * s * s, t = C3(Math.cos(a2) * Math.cos(p), Math.sin(p), Math.sin(a2) * Math.cos(p)); TT.push(t); if (j < n) P.push(P[j].clone().addScaledVector(t, L / n)); }
    const base = dead ? [0.3, 0.19, 0.09] : [lerp(0.1, 0.17, R()) + old * 0.05, lerp(0.2, 0.27, R()), lerp(0.03, 0.05, R())];
    for (const S of [side, C3(0, 1, 0)]) strip(P, P.map(() => S), P.map((_, j) => lerp(0.05, 0.007, (j / n) ** 0.6)), () => (dead ? [0.32, 0.2, 0.1] : [0.3, 0.32, 0.1]), (u) => [u, ph, 0]);
    const M = 74; for (let j = 0; j < M; j++) for (const sd of [-1, 1]) {
      const s = 0.13 + (0.865 * (j + R() * 0.5)) / M; if (dead && R() < 0.3) continue; const f = s * n, a = Math.min(n - 1, Math.floor(f)), p0 = P[a].clone().lerp(P[a + 1], f - a), t = TT[a], S = side.clone().applyAxisAngle(t, tw * s + 0), U = C3().crossVectors(S, t).multiplyScalar(-1); if (U.y < 0) U.negate();
      const an = lerp(1.2, 0.42, s) + (R() - 0.5) * 0.2, ln = 0.98 * Math.sin(Math.PI * (0.1 + 0.83 * s)) ** 0.65 * (0.85 + R() * 0.25) * (dead ? 0.8 : 1), d = t.clone().multiplyScalar(Math.cos(an)).addScaledVector(S, sd * Math.sin(an)).addScaledVector(U, 0.24 - old * 0.1).normalize(), Q = [p0], WW = [], SS = [], K = 5, dr = (0.07 + 0.16 * old + R() * 0.07) * (dead ? 2 : 1);
      for (let q = 0; q < K; q++) { d.y -= dr * (0.6 + q * 0.35); d.normalize(); Q.push(Q[q].clone().addScaledVector(d, ln / K)); } const wv = t.clone().addScaledVector(d, -t.dot(d)).normalize(); for (let q = 0; q <= K; q++) { SS.push(wv); WW.push(0.027 * Math.sin(Math.PI * Math.min(1, 0.2 + (q / K) * 0.62)) * (q === K ? 0.06 : 1) * 1.1); }
      const v = 0.75 + R() * 0.5, yl = R() < 0.06 + old * 0.12 ? 1 : 0; strip(Q, SS, WW, (u) => { c1.setRGB(base[0] * v + yl * 0.12, base[1] * v, base[2] * v); const b = u > 0.8 ? 0.55 : 0; return [lerp(c1.r, 0.32, b), lerp(c1.g, 0.24, b), lerp(c1.b, 0.1, b)]; }, (u) => [s * 0.9 + u * 0.12, ph, 0.25 + u]);
    }
  }
  const crown = buf(new THREE.BufferGeometry(), [["position", pos, 3], ["normal", nor, 3], ["color", col, 3], ["aFx", fx, 3]], idx);
  const trunk = limb([[0, -0.25, 0], [lean * 0.4, h * 0.24, 0.02], [lean * 0.74, h * 0.56, 0], [lean * 0.93, h * 0.82, 0], [lean, h * 1.0, 0]], (u) => 0.105 + 0.13 * Math.exp(-u * 13) + 0.03 * Math.exp(-((1 - u) * 9)), { n: 210, m: 20, rep: [2, h * 1.1], bump: (u, a) => 0.075 * (1 - ((u * h * 5.5 + 0.04 * Math.sin(a)) % 1)) + 0.03 * Math.sin(a * 3 + u * 20) });
  return { crown, trunk, top, R };
}
/** A coconut palm in real size (metres), its crown moving in the wind. */
export function coconutPalm({ seed = 1, h = 7, lean = 2 } = {}) {
  const key = `${seed}|${h}|${lean}`, q = (PALM[key] ??= palmParts(seed, h, lean)), g = G(); PALM.leaf ??= leafMat(); PALM.bark ??= pbr("palm_tree_bark", { repeat: [1, 1], color: 0xc9bba6, normalScale: 1.6 }); PALM.nut ??= grain(new THREE.MeshPhysicalMaterial({ color: 0x7d8a2c, roughness: 0.42, clearcoat: 0.3 }), { scale: 16, amp: 0.12, spots: 0.7 }); PALM.nut2 ??= grain(new THREE.MeshPhysicalMaterial({ color: 0x9a6a2a, roughness: 0.5, clearcoat: 0.2 }), { scale: 16, amp: 0.15, spots: 0.7 });
  const c = new THREE.Mesh(q.crown, PALM.leaf); c.castShadow = c.receiveShadow = true; c.frustumCulled = false; g.add(c); solidMesh(q.trunk, PALM.bark, g);
  for (let i = 0; i < 11; i++) { const a = i * 2.4 + seed, r = 0.2 + hash(i, seed) * 0.12, o = solidMesh(new THREE.SphereGeometry(0.115, 26, 20), hash(i, seed + 2) > 0.7 ? PALM.nut2 : PALM.nut, g); o.scale.set(0.9, 1.22, 0.9); o.position.set(q.top.x + Math.cos(a) * r, q.top.y - 0.16 - hash(i, seed + 1) * 0.24, q.top.z + Math.sin(a) * r); o.rotation.set(Math.sin(a) * 0.4, a, -Math.cos(a) * 0.4); }
  return { group: g };
}
/** Scrub: thousands of windblown grass and herb blades. at(i) → [x, y, z, size] or null. */
export function scrub(n, at, { h = 0.34, blades = 34, c1 = [0.22, 0.24, 0.09], c2 = [0.42, 0.36, 0.17], seed = 3 } = {}) {
  const R = rnd(seed), pos = [], nor = [], col = [], fx = [], idx = []; for (let b = 0; b < blades; b++) { const a = R() * 6.28, r = Math.sqrt(R()) * 0.13, x = Math.cos(a) * r, z = Math.sin(a) * r, L = h * (0.45 + R() * 0.75), lean = 0.12 + R() * 0.55, w = 0.0045 + R() * 0.005, o = pos.length / 3, m = R(), sx = -Math.sin(a + 1.2), sz = Math.cos(a + 1.2); for (let j = 0; j <= 4; j++) { const u = j / 4, bx = x + Math.cos(a) * lean * L * u * u, by = L * u * (1 - lean * 0.35 * u), bz = z + Math.sin(a) * lean * L * u * u; for (const e of [-1, 1]) { pos.push(bx + sx * w * e * (1 - u * 0.92), by, bz + sz * w * e * (1 - u * 0.92)); nor.push(Math.cos(a) * 0.35, 1, Math.sin(a) * 0.35); const s = 0.45 + u * 0.75; col.push(lerp(c1[0], c2[0], m * 0.6 + u * 0.4) * s, lerp(c1[1], c2[1], m * 0.6 + u * 0.4) * s, lerp(c1[2], c2[2], m * 0.6 + u * 0.4) * s); fx.push(u, a, 0); } if (j) idx.push(o + j * 2 - 2, o + j * 2 - 1, o + j * 2, o + j * 2 - 1, o + j * 2 + 1, o + j * 2); } }
  const g = buf(new THREE.BufferGeometry(), [["position", pos, 3], ["normal", nor, 3], ["color", col, 3], ["aFx", fx, 3]], idx), im = new THREE.InstancedMesh(g, leafMat({ roughness: 0.7 }, true), n), d = new THREE.Object3D(); let c = 0; for (let i = 0; i < n; i++) { const p = at(i); if (!p) continue; d.position.set(p[0], p[1], p[2]); d.rotation.y = hash(i, 5) * 6.28; d.scale.setScalar(p[3]); d.updateMatrix(); im.setMatrixAt(c++, d.matrix); } im.count = c; im.frustumCulled = false; im.receiveShadow = true; im.castShadow = true; return im;
}
/** Bits of coral and stone on the beach. */
export function rubble(n, at, { size = 0.05, color = 0xd8cdb8, seed = 9 } = {}) {
  const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = C3().fromBufferAttribute(p, i), s = 1 + 0.32 * noise(v.x * 1.5 + seed, v.y * 1.5, v.z * 1.5) + 0.12 * noise(v.x * 5, v.y * 5, v.z * 5); p.setXYZ(i, v.x * s, v.y * s * 0.62, v.z * s * 0.8); } g.computeVertexNormals();
  const im = new THREE.InstancedMesh(g, pbr("rock_boulder_dry", { repeat: [1, 1], color }), n), d = new THREE.Object3D(), c = new THREE.Color(); for (let i = 0; i < n; i++) { const q = at(i), s = size * (0.25 + hash(i, 4) ** 3 * 1.6) * (q[3] ?? 1); d.position.set(q[0], q[1] + s * 0.15, q[2]); d.rotation.set(hash(i, 1) * 0.8, hash(i, 2) * 6.28, hash(i, 3) * 0.8); d.scale.setScalar(s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, c.setScalar(0.6 + hash(i, 7) * 0.55)); } im.castShadow = im.receiveShadow = true; im.frustumCulled = false; return im;
}

// ───────────────────────── birds ─────────────────────────
/** One feather: a curved, rounded blade lying in the xz plane, pointing to −z. */
function quill(len, w, { cup = 0.25, bend = 0.1, tip = 0.35 } = {}) {
  const g = new THREE.PlaneGeometry(1, 1, 6, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 2, u = 0.5 - p.getY(i), W = w * 0.5 * Math.min(1, (u + 0.06) * 5) ** 0.6 * (u > 1 - tip ? Math.sqrt(Math.max(0, 1 - ((u - 1 + tip) / tip) ** 2)) : 1); p.setXYZ(i, x * W, -x * x * cup * w + Math.abs(x) * 0.0 - bend * len * u * u + (Math.abs(x) < 0.05 ? w * 0.03 : 0), -u * len); } g.computeVertexNormals(); return g;
}
let BOOBY = null;
/** A masked booby (a sea bird of the Pacific islands), 0.75 m tall, with real feather layers. head turns, wings lift(0–1). */
export function booby({ seed = 1 } = {}) {
  const W = 0xf1eee6, D = 0x1b1a1f, B = (BOOBY ??= (() => {
    const body = sculpt([{ a: [0, 0.29, -0.05], b: [0, 0.42, 0.055], r: 0.118, r2: 0.112, c: W }, { a: [0, 0.4, 0.07], r: 0.105, s: [1, 1.1, 0.95], c: W }, { a: [0, 0.27, -0.12], b: [0, 0.2, -0.27], r: 0.088, r2: 0.035, c: W }, { a: [0, 0.46, 0.075], b: [0, 0.575, 0.1], r: 0.078, r2: 0.05, c: W }, { m: true, a: [0.052, 0.225, -0.01], b: [0.06, 0.165, 0.006], r: 0.05, r2: 0.026, c: W, k: 0.07 }, { paint: true, a: [0, 0.18, -0.33], r: 0.07, c: D, soft: 0.03 }], { step: 0.0085, blend: 0.045 });
    const head = sculpt([{ a: [0, -0.06, -0.012], b: [0, 0.03, 0.004], r: 0.05, r2: 0.05, c: W }, { a: [0, 0.045, 0.012], r: 0.056, s: [0.88, 0.92, 1.12], c: W }, { a: [0, 0.035, 0.062], b: [0, 0.028, 0.095], r: 0.03, r2: 0.021, c: 0x22222a, k: 0.02, hair: 0 }, { paint: true, a: [0, 0.026, 0.082], r: 0.043, s: [1.1, 0.85, 1], c: 0x17171d, soft: 0.006, hair: 0 }], { step: 0.0055, blend: 0.03, sharp: 90 });
    const bill = limb([[0, 0.031, 0.075], [0, 0.03, 0.13], [0, 0.022, 0.185], [0, 0.008, 0.222]], (u) => 0.0225 * (1 - u) ** 0.75 + 0.002, { n: 40, m: 20, flat: 1.15, bump: (u, a) => (Math.abs(Math.sin(a)) < 0.16 && Math.cos(a) !== 9 ? -0.06 : 0) });
    return { body, head, bill };
  })()), g = G(), skin = grain(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), { scale: 40, amp: 0.1 }), hair = (geo, o) => coat(geo, { width: 0.011, len: 0.03, lift: 0.07, droop: 0, tint: 0.09, segs: 2, rough: 0.82, shade: 0.8, ...o });
  solidMesh(B.body, skin, g); g.add(hair(B.body, { n: 11000, seed, flow: (x, y, z) => [x * 2, -0.75, -0.55] }));
  const head = G(); head.position.set(0, 0.6, 0.105); g.add(head); solidMesh(B.head, skin, head); head.add(hair(B.head, { n: 7000, len: 0.014, width: 0.005, seed: seed + 1, flow: (x, y, z) => [x, -0.5, -1] }));
  solidMesh(B.bill, grain(new THREE.MeshPhysicalMaterial({ color: 0xd8b04a, roughness: 0.38, clearcoat: 0.35 }), { scale: 60, amp: 0.12, spots: 0.35 }), head); for (const s of [-1, 1]) { const e = eye(0.0115, 0xe8c030, "round", 0x1a1a1e); e.position.set(s * 0.0435, 0.046, 0.05); e.lookAt(head.localToWorld(C3(s * 0.4, 0.06, 0.32)).sub(C3(0, 0, 0))); head.add(e); }
  // Folded wings: white coverts over the long black flight feathers.
  const wm = new THREE.MeshStandardMaterial({ color: 0xe9e6de, roughness: 0.78, side: THREE.DoubleSide }), dm = new THREE.MeshStandardMaterial({ color: 0x2a2624, roughness: 0.62, side: THREE.DoubleSide }), F = {}, fe = (l, w) => (F[`${l}|${w}`] ??= quill(l, w)), wings = [-1, 1].map((s) => {
    const w = G(); w.position.set(s * 0.095, 0.455, 0.055); g.add(w); const put = (geo, m, x, y, z, rx, ry, rz) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; o.position.set(s * x, y, z); o.rotation.set(rx, s * ry, s * rz, "YXZ"); w.add(o); return o; };
    for (let r = 0; r < 6; r++) for (let c = 0; c < 9 - (r > 3 ? 1 : 0); c++) { const u = c / 8, dark = r >= 4, y = -0.005 - r * 0.031 - u * (0.13 - r * 0.008) + (hash(c, r) - 0.5) * 0.004, z = -0.0 - u * 0.24 - r * 0.012; put(fe(dark ? 0.17 : 0.085, dark ? 0.04 : 0.044), dark ? dm : wm, 0.028 - u * 0.05 + 0.02 * Math.sin((r / 5) * 2.4) - r * 0.001, y, z, 0.42 + u * 0.12, 0.13, -1.28 + r * 0.03); }
    for (let i = 0; i < 6; i++) put(fe(0.27, 0.034), dm, -0.012 - i * 0.004, -0.155 + i * 0.008, -0.17 + i * 0.012, 0.4 + i * 0.012, 0.16, -1.2); return w;
  });
  for (let i = 0; i < 7; i++) { const o = new THREE.Mesh(quill(0.2, 0.034, { cup: 0.1 }), dm); o.position.set((i - 3) * 0.007, 0.19, -0.25); o.rotation.set(0.42, (i - 3) * -0.07, 0, "YXZ"); o.castShadow = true; g.add(o); }
  const leg = grain(new THREE.MeshPhysicalMaterial({ color: 0x6d7466, roughness: 0.5, clearcoat: 0.2, side: THREE.DoubleSide }), { scale: 90, amp: 0.3, spots: 0.4 }); for (const s of [-1, 1]) { solidMesh(limb([[s * 0.058, 0.16, 0.012], [s * 0.062, 0.08, -0.004], [s * 0.064, 0.012, 0.008]], () => 0.0095, { n: 14, m: 10 }), leg, g); const f = new THREE.PlaneGeometry(1, 1, 12, 8), p = f.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 2, u = 0.5 - p.getY(i), toe = Math.abs(Math.sin((x * 0.5 + 0.5) * Math.PI * 3 + Math.PI / 2)); p.setXYZ(i, s * 0.064 + x * u * 0.045 + s * u * 0.01, 0.005 + 0.006 * toe * (1 - u * 0.5), 0.0 + u * (0.082 + 0.012 * toe)); } f.computeVertexNormals(); solidMesh(f, leg, g); }
  return { group: g, head, wings, live: (t, ph = 0) => { const a = Math.sin(t * 0.9 + ph) + Math.sin(t * 2.1 + ph * 2) * 0.4; head.rotation.set(0.05 + Math.max(0, Math.sin(t * 1.3 + ph * 3)) * 0.18, a * 0.5, Math.sin(t * 1.7 + ph) * 0.12); wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * Math.max(0, Math.sin(t * 1.1 + ph * 2) - 0.6) * 0.5; }); g.rotation.z = Math.sin(t * 1.2 + ph) * 0.015; } };
}
/** Terns on the wing. path(i, t) → [x, y, z, heading, bank]; wings beat in the shader. */
export function terns(n, { span = 0.95, dark = 0x26282c } = {}) {
  const pos = [], col = [], idx = [], c = new THREE.Color(dark), add = (P, cl) => { const o = pos.length / 3; P.forEach((p) => { pos.push(...p); col.push(...cl); }); return o; }, dk = [c.r, c.g, c.b], wh = [0.85, 0.86, 0.88];
  for (let i = 0; i < 12; i++) { const u = i / 11, z = 0.2 - u * 0.42, r = 0.045 * Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.86)) ** 0.8 + 0.002; for (let j = 0; j < 8; j++) { const a = (j / 8) * 6.283, y = Math.sin(a) * r; add([[Math.cos(a) * r, y, z]], y > -0.004 ? dk : wh); } if (i) for (let j = 0; j < 8; j++) { const a = (i - 1) * 8 + j, b = (i - 1) * 8 + ((j + 1) % 8); idx.push(a, b, a + 8, b, b + 8, a + 8); } }
  for (const s of [-1, 1]) { const o = pos.length / 3; for (let i = 0; i <= 12; i++) { const u = i / 12, x = s * (0.02 + u * span * 0.5), le = 0.08 + 0.09 * Math.sin(Math.min(1, u * 2.2) * 1.57) - 0.27 * Math.max(0, u - 0.42) ** 1.25, ch = 0.135 * (1 - u ** 2.2) + 0.006; pos.push(x, 0.018, le, x, 0.014, le - ch); col.push(...(u < 0.9 ? wh : dk), ...dk); if (i) { const q = o + i * 2; idx.push(q - 2, q - 1, q, q - 1, q + 1, q); } } const t = add([[s * 0.006, 0, -0.18], [s * 0.022, 0, -0.2], [s * 0.05, 0, -0.36]], dk); idx.push(t, t + 1, t + 2); }
  const g = buf(new THREE.BufferGeometry(), [["position", pos, 3], ["color", col, 3]], idx); g.computeVertexNormals(); const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.7 }); m.onBeforeCompile = (s) => { s.uniforms.uT = T; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uT;").replace("#include <begin_vertex>", "vec3 transformed=position;{float ph=float(gl_InstanceID)*2.4,gl=smoothstep(-.2,.5,sin(uT*.8+ph));float w=sin(uT*(13.+mod(ph,3.))+ph);float a=abs(position.x);transformed.y+=(w*.62*mix(.25,1.,gl)+.14)*a-sin(uT*(13.+mod(ph,3.))+ph-1.)*a*a*.7*gl;transformed.y-=w*.02;}"); }; m.customProgramCacheKey = () => "tern";
  const im = new THREE.InstancedMesh(g, m, n), d = new THREE.Object3D(); im.frustumCulled = false; im.castShadow = true; return { mesh: im, fly: (t, path) => { for (let i = 0; i < n; i++) { const [x, y, z, h, b = 0, s = 1] = path(i, t); d.position.set(x, y, z); d.rotation.set(0, h, b, "YXZ"); d.scale.setScalar(s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); } im.instanceMatrix.needsUpdate = true; } };
}

// ───────────────────────── outrigger canoe ─────────────────────────
/** A Pacific outrigger canoe, 5.6 m, dugout hull with a float, two seats, lashings, paddles, a lantern; sail = with mast and sail. */
export function canoe({ sail = false } = {}) {
  const g = G(), wood = pbr("raw_wooden_floor_01", { repeat: [1, 1], color: 0xa06a3c, normalScale: 1.5, side: THREE.DoubleSide }), pale = pbr("raw_wooden_floor_01", { repeat: [1, 1], color: 0xd8b080, normalScale: 1.2 }), cord = pbr("hessian_230", { repeat: [6, 1], color: 0xcdb184 }), L = 2.8, n = 90, m = 22, pos = [], uv = [], idx = [];
  const beam = (u) => 0.3 * (1 - Math.abs(u) ** 2.6) ** 0.75 + 0.012, keel = (u) => 0.02 + 0.42 * Math.abs(u) ** 4.2, gun = (u) => 0.46 + 0.36 * Math.abs(u) ** 3.2;
  for (const inn of [0, 1]) for (let i = 0; i <= n; i++) { const u = (i / n) * 2 - 1, b = Math.max(0.004, beam(u) - inn * 0.035), y0 = keel(u) + inn * 0.2, y1 = gun(u); for (let j = 0; j <= m; j++) { const a = (j / m) * Math.PI, sx = -Math.cos(a), x = Math.sign(sx) * Math.abs(sx) ** 0.62 * b, y = y1 - (y1 - Math.min(y0, y1 - 0.01)) * Math.sin(a) ** 0.75; pos.push(x, y, u * L * (1 - inn * 0.012)); uv.push(u * 2.4 + inn, (j / m) * 0.9); if (i < n && j < m) { const q = inn * (n + 1) * (m + 1) + i * (m + 1) + j; idx.push(q, q + m + 1, q + 1, q + 1, q + m + 1, q + m + 2); } } }
  const h = buf(new THREE.BufferGeometry(), [["position", pos, 3], ["uv", uv, 2]], idx); h.computeVertexNormals(); solidMesh(h, wood, g);
  for (const s of [-1, 1]) solidMesh(limb(Array.from({ length: 21 }, (_, i) => { const u = (i / 20) * 2 - 1; return [s * (beam(u) - 0.012), gun(u) + 0.008, u * L]; }), () => 0.026, { n: 90, m: 10, rep: [0.4, 6] }), pale, g);
  for (const s of [-1, 1]) solidMesh(limb([[0, gun(1) - 0.05, s * 2.72], [0, gun(1) + 0.1, s * 2.86], [0, gun(1) + 0.27, s * 2.9]], (u) => 0.05 * (1 - u * 0.65), { n: 20, m: 12 }), wood, g);
  const seats = [-0.75, 0.6].map((z) => rbox(0.6, 0.035, 0.27, pale, 0, 0.43, z, g, { bevel: 0.012 }));
  solidMesh(limb([[1.55, 0.2, -1.75], [1.55, 0.08, -1.4], [1.55, 0.06, 0], [1.55, 0.08, 1.4], [1.55, 0.22, 1.8]], (u) => 0.095 * Math.sin(Math.PI * (0.06 + u * 0.88)) ** 0.4, { n: 60, m: 16, rep: [1, 4] }), wood, g);
  for (const z of [-1.05, 1.05]) { solidMesh(limb([[-0.42, 0.5, z], [0.35, 0.56, z], [1.05, 0.52, z], [1.5, 0.22, z], [1.56, 0.12, z]], () => 0.034, { n: 50, m: 12, rep: [0.5, 4], bump: (u) => 0.04 * Math.sin(u * 60) }), pale, g); for (const [x, y] of [[-0.29, 0.5], [0.29, 0.54], [1.54, 0.16]]) for (let i = 0; i < 5; i++) { const o = solidMesh(new THREE.TorusGeometry(0.05, 0.009, 8, 22), cord, g); o.position.set(x + (i - 2) * 0.017, y, z); o.rotation.set(i * 0.1, Math.PI / 2 + (i % 2 ? 0.35 : -0.35), 0); } }
  for (const [x, z, r] of [[-0.16, 0.05, 0.05], [0.15, -0.05, -0.05]]) { const p = G(); p.position.set(x, 0.47, z); p.rotation.set(0.05, r, 0.1); g.add(p); solidMesh(limb([[0, 0, -0.75], [0, 0, 0.45]], () => 0.017, { n: 10, m: 10 }), pale, p); const bl = solidMesh(new THREE.SphereGeometry(1, 28, 18).rotateX(Math.PI / 2), pale, p); bl.scale.set(0.07, 0.011, 0.27); bl.position.z = 0.66; }
  // Lantern on the stern: brass cage, glass, flame light.
  const lan = G(), br = grain(new THREE.MeshStandardMaterial({ color: 0xb08a44, metalness: 1, roughness: 0.36 }), { scale: 40, amp: 0.15, spots: 0.4 }), prof = (P, mt) => solidMesh(new THREE.LatheGeometry(P.map(([a, b]) => new THREE.Vector2(a, b)), 40), mt, lan); prof([[0, 0], [0.075, 0], [0.08, 0.012], [0.07, 0.03], [0.055, 0.045], [0.05, 0.05]], br); prof([[0.05, 0.19], [0.066, 0.2], [0.05, 0.225], [0.022, 0.24], [0.016, 0.255], [0, 0.256]], br); const gl = new THREE.Mesh(new THREE.LatheGeometry([[0.048, 0.05], [0.06, 0.09], [0.056, 0.15], [0.046, 0.19]].map(([a, b]) => new THREE.Vector2(a, b)), 36), new THREE.MeshPhysicalMaterial({ color: 0xffe2b0, transparent: true, opacity: 0.28, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false })); lan.add(gl); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.4; solidMesh(limb([[Math.cos(a) * 0.066, 0.02, Math.sin(a) * 0.066], [Math.cos(a) * 0.074, 0.12, Math.sin(a) * 0.074], [Math.cos(a) * 0.06, 0.205, Math.sin(a) * 0.06]], () => 0.0035, { n: 12, m: 8 }), br, lan); } const hd = solidMesh(new THREE.TorusGeometry(0.07, 0.004, 8, 40, Math.PI), br, lan); hd.position.y = 0.21;
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.016, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(8, 4.2, 1.4), toneMapped: true })); fl.scale.y = 2.2; fl.position.y = 0.105; lan.add(fl); const lamp = new THREE.PointLight(0xffa850, 3, 7, 1.6); lamp.position.y = 0.16; lan.add(lamp); lan.position.set(0, 0.45, -1.35); lan.scale.setScalar(1.35); g.add(lan);
  let cloth = null; const rig = G(); g.add(rig); if (sail) {
    solidMesh(limb([[0, 0.3, 0.55], [0.02, 2, 0.5], [0.02, 3.4, 0.42]], (u) => 0.042 * (1 - u * 0.4), { n: 40, m: 12, rep: [0.6, 5] }), pale, rig); const A = C3(0, 0.75, 1.75), B2 = C3(0.0, 4.3, 0.1), D = C3(0.25, 1.15, -1.9), sg = new THREE.PlaneGeometry(1, 1, 40, 40), p = sg.attributes.position, base = []; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = p.getY(i) + 0.5, q = A.clone().multiplyScalar(1 - v).addScaledVector(B2, v), r = A.clone().multiplyScalar(1 - v).addScaledVector(D, v), o = q.lerp(r, u); o.x += 0.55 * v * Math.sin(Math.PI * u) ** 0.9; const e = 0.12 * v * Math.sin(Math.PI * u); o.y -= e; base.push(o); p.setXYZ(i, o.x, o.y, o.z); } sg.computeVertexNormals();
    const st = tex(1024, 1024, (c, w, h2) => { c.fillStyle = "#e9dcc0"; c.fillRect(0, 0, w, h2); for (let i = 0; i < 9000; i++) { c.fillStyle = hash(i, 1) > 0.5 ? "rgba(120,90,50,.05)" : "rgba(255,250,235,.07)"; c.fillRect(hash(i, 2) * w, hash(i, 3) * h2, 60 * hash(i, 4), 2); } c.strokeStyle = "rgba(110,80,45,.5)"; c.lineWidth = 3; for (let i = 1; i < 9; i++) { c.beginPath(); c.moveTo((i / 9) * w, 0); c.lineTo((i / 9) * w, h2); c.stroke(); } }); cloth = new THREE.Mesh(sg, new THREE.MeshPhysicalMaterial({ map: st, color: 0xffffff, roughness: 0.85, side: THREE.DoubleSide, sheen: 0.3, emissive: 0xffffff, emissiveMap: st, emissiveIntensity: 0.05 })); cloth.castShadow = cloth.receiveShadow = true; rig.add(cloth);
    for (const [a, b] of [[A, B2], [A, D]]) { const mid = a.clone().lerp(b, 0.5); mid.x += 0.03; solidMesh(limb([a.toArray(), mid.toArray(), b.toArray()], () => 0.027, { n: 30, m: 10, rep: [0.5, 5] }), pale, rig); }
  }
  return { group: g, rig, seats, lamp, flame: fl, lantern: lan, glow: (t, v = 1) => { lamp.intensity = v * (3 + Math.sin(t * 11) * 0.3 + Math.sin(t * 23) * 0.2); fl.scale.set(1, 2.2 + Math.sin(t * 13) * 0.25, 1); fl.visible = v > 0.01; } };
}

// ───────────────────────── tear-off calendar ─────────────────────────
const sheetTex = (month, day, ink) => tex(1024, 1280, (c, w, h) => {
  c.fillStyle = "#f6f1e4"; c.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { c.fillStyle = hash(i, 1) > 0.5 ? "rgba(120,95,60,.045)" : "rgba(255,255,255,.12)"; c.save(); c.translate(hash(i, 2) * w, hash(i, 3) * h); c.rotate(hash(i, 4) * 3); c.fillRect(0, 0, 8 + hash(i, 5) * 26, 1.5); c.restore(); }
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "rgba(90,60,30,.16)"); g.addColorStop(0.08, "rgba(90,60,30,0)"); g.addColorStop(0.93, "rgba(90,60,30,0)"); g.addColorStop(1, "rgba(90,60,30,.12)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = ink; c.fillRect(70, 110, w - 140, 215); c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#f8f2e2"; c.font = '132px "Pop"'; c.fillText(month, w / 2, 226, w - 200); c.fillStyle = ink; c.font = '690px "Pop"'; c.fillText(day, w / 2, 760, w - 150); c.fillRect(70, 1180, w - 140, 10);
  c.globalCompositeOperation = "destination-out"; c.globalAlpha = 1; void 0; c.globalCompositeOperation = "source-over"; c.fillStyle = "rgba(40,30,20,.75)"; for (let i = 0; i < 30; i++) c.fillRect(20 + i * 34, 44, 16, 4);
});
/** A tear-off day calendar: a thick paper block on a wooden board. pages = [[month, day, ink], …] front to back; tear(i, 0–1) rips a page off. */
export function dayCalendar(pages, { w = 0.86, h = 1.08 } = {}) {
  const g = G(), wood = pbr("raw_wooden_floor_01", { tile: 0.7, color: 0x8a5a34, normalScale: 1.4 }), R = rnd(pages.length * 7 + pages[0][1].length); rbox(w + 0.14, h + 0.3, 0.045, wood, 0, h / 2 + 0.03, -0.075, g, { bevel: 0.014, seg: 3 });
  const edge = tex(512, 128, (c, a, b) => { c.fillStyle = "#e8e0cc"; c.fillRect(0, 0, a, b); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(90,70,45,${0.1 + hash(i, 1) * 0.3})`; c.fillRect(0, (i / 90) * b, a, 0.7); } }), stack = rbox(w, h, 0.05, new THREE.MeshStandardMaterial({ map: edge, roughness: 0.9 }), 0, h / 2, -0.028, g, { bevel: 0.003 }); stack.castShadow = true;
  const tin = grain(new THREE.MeshStandardMaterial({ color: 0xa81e22, metalness: 0.55, roughness: 0.38 }), { scale: 22, amp: 0.08, spots: 0.3 }), bar = rbox(w + 0.03, 0.075, 0.075, tin, 0, h + 0.012, -0.016, g, { bevel: 0.012, seg: 3 }); void bar; for (const x of [-0.3, 0, 0.3]) { const o = solidMesh(new THREE.SphereGeometry(0.014, 20, 12), new THREE.MeshStandardMaterial({ color: 0xd8d4c8, metalness: 1, roughness: 0.3 }), g); o.scale.z = 0.5; o.position.set(x, h + 0.012, 0.022); }
  const nail = solidMesh(new THREE.TorusGeometry(0.035, 0.007, 10, 30), new THREE.MeshStandardMaterial({ color: 0x8a8782, metalness: 1, roughness: 0.4 }), g); nail.position.set(0, h + 0.2, -0.045);
  const P = pages.map(([m, d, ink], i) => { const geo = new THREE.PlaneGeometry(w, h, 36, 48), map = sheetTex(m, d, ink), mat = new THREE.MeshPhysicalMaterial({ map, roughness: 0.86, side: THREE.DoubleSide, sheen: 0.15 }); mat.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\nif(!gl_FrontFacing)diffuseColor.rgb=mix(vec3(.86,.82,.72),diffuseColor.rgb,.12);"); }; const o = new THREE.Mesh(geo, mat); o.castShadow = o.receiveShadow = true; o.position.z = 0.004 - i * 0.003; o.userData = { base: geo.attributes.position.array.slice(), last: -1 }; g.add(o); return o; });
  const jag = Array.from({ length: 37 }, () => R() * 0.012);
  /** x: 0 lies flat, up to 0.55 the corner curls and the page rips along the perforation, then it flies off with the wind. */
  const tear = (i, x, dirX = 1) => { const o = P[i], b = o.userData.base, p = o.geometry.attributes.position; o.visible = x < 0.999; if (x === o.userData.last) return; o.userData.last = x; const c = Math.min(1, x / 0.55), f = Math.max(0, (x - 0.5) / 0.5), rad = lerp(0.5, 0.17, c), a = 0.75, ca = Math.cos(a), sa = Math.sin(a), far = lerp(0.95, -0.42, c * c * (3 - 2 * c));
    for (let v = 0; v < p.count; v++) { let X = b[v * 3] * dirX, Y = b[v * 3 + 1], Z = 0; if (x > 0 && Y > h / 2 - 0.03) Y -= jag[v % 37] * Math.min(1, c * 3); const s = X * ca - Y * sa, q = X * sa + Y * ca, d = s - far * 0.8; if (d > 0 && x > 0) { const th = Math.min(d / rad, Math.PI * 1.15), over = d - th * rad, ns = far * 0.8 + Math.sin(th) * rad + Math.cos(th) * over; Z = (1 - Math.cos(th)) * rad + Math.sin(th) * over; X = ns * ca + q * sa; Y = -ns * sa + q * ca; } if (f > 0) Z += 0.05 * f * Math.sin(Y * 7 + X * 4 + f * 9); p.setXYZ(v, X * dirX, Y, Z); }
    p.needsUpdate = true; o.geometry.computeVertexNormals(); const e = f * f; o.position.set(dirX * (f * 0.35 + e * 1.1), h / 2 + 0.25 * Math.sin(f * 2.6) - e * 0.55, 0.004 - i * 0.003 + f * 1.15); o.rotation.set(-f * 1.3, dirX * f * 1.7, -dirX * f * 1.5); };
  P.forEach((_, i) => { P[i].position.y = h / 2; }); return { group: g, pages: P, tear };
}
/** A driftwood post and foot that holds a calendar on the beach. */
export function post(hh = 0.62) { const g = G(), m = pbr("bark_brown_02", { repeat: [1, 2], color: 0xb39a80, normalScale: 1.4 }); for (const s of [-1, 1]) solidMesh(limb([[s * 0.3, -0.35, -0.12], [s * 0.29, hh * 0.5, -0.13], [s * 0.27, hh + 0.5, -0.13]], (u) => 0.042 - u * 0.008, { n: 40, m: 14, rep: [1, 2], bump: (u, a) => 0.09 * noise(u * 9 + s, a * 1.2, 2) }), m, g); return g; }

// ───────────────────────── clouds near the camera ─────────────────────────
let PUFFS = null;
/** Soft lit clouds floating over an island seen from the air. list = [[x, y, z, size], …]; returns drift(t). */
export function puffs(scene, list, { color = [1.2, 1.2, 1.2], o = 0.9 } = {}) {
  PUFFS ??= [1, 2, 3].map((sd) => { const S = 256, c = document.createElement("canvas"); c.width = c.height = S; const x = c.getContext("2d"), d = x.createImageData(S, S), f = (u, v) => { let a = 0, w = 0.5, q = 3.2; for (let i = 0; i < 5; i++) { a += w * (noise(u * q + sd * 7, v * q * 1.5, i * 3 + sd) * 0.5 + 0.5); q *= 2.05; w *= 0.52; } return a; }; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const u = i / S, v = j / S, r = Math.hypot((u - 0.5) / 0.48, (v - 0.54) / (v < 0.54 ? 0.38 : 0.2)), n = f(u, v), a = clamp01((n - 0.18 - r * r * 0.42) * 3.4) * clamp01((1 - r) * 3), l = clamp01(0.52 + (n - f(u + 0.03, v - 0.05)) * 2.6 + (0.54 - v) * 1.1), q = (j * S + i) * 4; d.data[q] = lerp(128, 255, l); d.data[q + 1] = lerp(140, 254, l); d.data[q + 2] = lerp(162, 250, l); d.data[q + 3] = a * 255; } x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; });
  const P = list.map(([x, y, z, s], i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFFS[i % 3], color: new THREE.Color(...color), transparent: true, opacity: o, depthWrite: false })); m.scale.set(s * (i % 2 ? 1 : -1), s * 0.62, 1); m.position.set(x, y, z); m.renderOrder = 6; scene.add(m); return [m, x]; }); return (t) => P.forEach(([m, x], i) => { m.position.x = x + t * 0.035 * (0.7 + hash(i, 9) * 0.6) - 0.6; });
}

export { G, T, NOISE, C3, noise, rnd, limb };
