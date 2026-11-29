import * as THREE from 'three';

/*
 * Light moods for the gallery. The site uses 'night'; the other moods are kept
 * so a different look can be switched on later with lighting.set('day') etc.
 * Every value is blended smoothly when the mood changes.
 */
export const MOODS = {
  morning: {
    env: 0.32, windows: 0,
    label: 'Morning',
    hemiSky: '#fff3e2', hemiGround: '#8a7a68', hemi: 1.6, ambient: 0.32,
    ceiling: '#fff1de', ceilingInt: 18, sky: '#f6f2ff', spots: 1.0,
    lantern: 0.25, facade: 0.5, exposure: 1.08,
    skyTop: '#9fb6d6', skyHorizon: '#f7dcc7', ground: '#5b5048',
  },
  day: {
    env: 0.38, windows: 0,
    label: 'Daylight',
    hemiSky: '#ffffff', hemiGround: '#8c7b66', hemi: 1.95, ambient: 0.38,
    ceiling: '#ffffff', ceilingInt: 22, sky: '#ffffff', spots: 0.9,
    lantern: 0.1, facade: 0.3, exposure: 1.12,
    skyTop: '#6f9fd6', skyHorizon: '#d9e8f4', ground: '#62574c',
  },
  sunset: {
    env: 0.24, windows: 0.35,
    label: 'Sunset',
    hemiSky: '#ffd2a1', hemiGround: '#7a5440', hemi: 1.35, ambient: 0.28,
    ceiling: '#ffc98e', ceilingInt: 17, sky: '#ffcf9a', spots: 1.15,
    lantern: 0.8, facade: 0.9, exposure: 1.08,
    skyTop: '#4a4a7a', skyHorizon: '#f29a5c', ground: '#3e2f2a',
  },
  night: {
    env: 0.07, windows: 1.1,
    label: 'Night',
    hemiSky: '#8fa2c9', hemiGround: '#2b2420', hemi: 0.42, ambient: 0.1,
    ceiling: '#ffd9a8', ceilingInt: 9, sky: '#1c2840', spots: 1.55,
    lantern: 1.3, facade: 1.25, exposure: 1.18,
    skyTop: '#05070f', skyHorizon: '#1b2338', ground: '#120f0d',
  },
};
export const ORDER = ['morning', 'day', 'sunset', 'night'];

export function moodForHour(h) {
  if (h >= 6 && h < 11) return 'morning';
  if (h >= 11 && h < 16.5) return 'day';
  if (h >= 16.5 && h < 19.5) return 'sunset';
  return 'night';
}

/** A big gradient sky dome with stars that fade in at night. */
function skyDome() {
  const geo = new THREE.SphereGeometry(120, 32, 16);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      top: { value: new THREE.Color() },
      horizon: { value: new THREE.Color() },
      ground: { value: new THREE.Color() },
      stars: { value: 0 },
    },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      uniform vec3 top; uniform vec3 horizon; uniform vec3 ground; uniform float stars; varying vec3 vDir;
      float hash(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164))) * 43758.5453); }
      void main(){
        float y = vDir.y;
        vec3 c = y > 0.0 ? mix(horizon, top, pow(clamp(y,0.0,1.0), 0.55)) : mix(horizon, ground, clamp(-y*4.0,0.0,1.0));
        if (y > 0.05) { vec3 cell = floor(vDir * 260.0); float h = hash(cell); c += stars * step(0.9965, h) * (0.6 + 0.4*hash(cell+1.0)); }
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  return mesh;
}

export class Lighting {
  constructor(scene, renderer, lights) {
    this.renderer = renderer;
    this.l = lights;
    this.dome = skyDome();
    scene.add(this.dome);
    scene.background = null;
    this.baseSpot = lights.spots.map((s) => s.intensity);
    this.baseLantern = lights.lanterns.map((x) => x.light.intensity);
    this.baseFacade = lights.facade.intensity;
    this.cur = null;
    this.from = null;
    this.to = null;
    this.t = 1;
    this.name = null;
  }

  static vals(m) {
    const c = (x) => new THREE.Color(x);
    return {
      hemiSky: c(m.hemiSky), hemiGround: c(m.hemiGround), hemi: m.hemi, ambient: m.ambient,
      ceiling: c(m.ceiling), ceilingInt: m.ceilingInt, sky: c(m.sky), spots: m.spots,
      lantern: m.lantern, facade: m.facade, exposure: m.exposure,
      skyTop: c(m.skyTop), skyHorizon: c(m.skyHorizon), ground: c(m.ground),
      stars: m === MOODS.night ? 1 : 0,
      env: m.env, windows: m.windows,
    };
  }

  set(name, seconds = 2.2) {
    this.name = name;
    const target = Lighting.vals(MOODS[name]);
    if (!this.cur || seconds <= 0) {
      this.cur = target;
      this.t = 1;
      this.apply(target);
      return;
    }
    this.from = this.cur;
    this.to = target;
    this.t = 0;
    this.dur = seconds;
  }

  update(dt) {
    if (this.t >= 1) return;
    this.t = Math.min(1, this.t + dt / this.dur);
    const k = this.t * this.t * (3 - 2 * this.t);
    const a = this.from;
    const b = this.to;
    const mix = {};
    for (const key in b) mix[key] = b[key] instanceof THREE.Color ? a[key].clone().lerp(b[key], k) : a[key] + (b[key] - a[key]) * k;
    this.cur = mix;
    this.apply(mix);
  }

  apply(v) {
    const l = this.l;
    l.hemi.color.copy(v.hemiSky);
    l.hemi.groundColor.copy(v.hemiGround);
    l.hemi.intensity = v.hemi;
    l.ambient.intensity = v.ambient;
    for (const p of l.ceiling) {
      p.color.copy(v.ceiling);
      p.intensity = v.ceilingInt;
    }
    l.skyMat.color.copy(v.sky);
    l.spots.forEach((s, i) => (s.intensity = this.baseSpot[i] * v.spots));
    l.lanterns.forEach((x, i) => {
      x.light.intensity = this.baseLantern[i] * v.lantern;
      x.glass.emissiveIntensity = 0.4 + 1.6 * v.lantern;
    });
    l.facade.intensity = this.baseFacade * v.facade;
    this.renderer.toneMappingExposure = v.exposure;
    l.scene.environmentIntensity = v.env;
    l.windows.emissiveIntensity = v.windows;
    const u = this.dome.material.uniforms;
    u.top.value.copy(v.skyTop);
    u.horizon.value.copy(v.skyHorizon);
    u.ground.value.copy(v.ground);
    u.stars.value = v.stars;
  }
}
