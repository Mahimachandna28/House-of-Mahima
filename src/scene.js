import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import * as T from './textures.js';
import { buildEntrance } from './entrance.js';

// Gallery dimensions (metres)
export const HALL = {
  width: 11,
  height: 5,
  radius: 26, // radius of the hall's centre line: smaller = tighter curve
  firstS: 7.6, // distance along the hall to the first painting
  step: 3.2, // distance along the hall between paintings (they alternate walls)
  eye: 1.65,
  artY: 1.75,
};

/*
 * The hall is a gentle arc curving to the right. A point on its centre line,
 * `s` metres in from the doorway, is at angle θ = s / R around the arc centre C:
 *     P(θ) = C + R · (−cos θ, 0, −sin θ),   C = (R, 0, 0)
 * so the doorway (θ = 0) sits at the origin and the hall starts heading −z.
 */
/** Average colour around an image's border: used for the sides of a frame or canvas. */
function edgeColour(img) {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0, 32, 32);
  const d = g.getImageData(0, 0, 32, 32).data;
  let r = 0, gg = 0, b = 0, n = 0;
  for (let y = 0; y < 32; y++)
    for (let x = 0; x < 32; x++) {
      if (x > 1 && x < 30 && y > 1 && y < 30) continue; // border pixels only
      const i = (y * 32 + x) * 4;
      r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++;
    }
  return new THREE.Color(`rgb(${Math.round(r / n)}, ${Math.round(gg / n)}, ${Math.round(b / n)})`).convertSRGBToLinear();
}

export function buildGallery(scene, artworks, textures, artist, { reflections = true } = {}) {
  const W = HALL.width;
  const H = HALL.height;
  const R = HALL.radius;
  const C = new THREE.Vector3(R, 0, 0);
  const rIn = R - W / 2; // inner (right-hand) wall
  const rOut = R + W / 2; // outer (left-hand) wall
  const lastS = HALL.firstS + (artworks.length - 1) * HALL.step;
  const L = lastS + 7; // walkable length along the centre line
  const tMax = L / R;

  const at = (theta, r = R, y = 0) => new THREE.Vector3(C.x - r * Math.cos(theta), y, C.z - r * Math.sin(theta));

  // every light the time-of-day system adjusts
  const lights = { ceiling: [], spots: [] };
  const world = { paintings: [], clickables: [], floor: null, length: L, center: C, lights };

  // ── Base lights ───────────────────────────────────────────
  lights.hemi = new THREE.HemisphereLight('#fff6ea', '#8a7660', 1.8);
  lights.ambient = new THREE.AmbientLight('#fff8ee', 0.35);
  scene.add(lights.hemi, lights.ambient);
  for (let s = 4; s < L - 2; s += 9) {
    const p = new THREE.PointLight('#fff1dc', 22, 16, 2);
    p.position.copy(at(s / R, R, H - 0.6));
    scene.add(p);
    lights.ceiling.push(p);
  }

  // ── Materials ─────────────────────────────────────────────
  const wallMat = new THREE.MeshStandardMaterial({ map: T.plaster([1, 4]), roughness: 0.95 });
  const floorTile = (2 * rOut) / 5;
  // polished wood with a clear lacquer coat: picks up soft highlights from the room
  const floorMat = new THREE.MeshPhysicalMaterial({
    map: T.woodFloor([floorTile, floorTile]),
    roughness: 0.34,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
    transparent: reflections,
    opacity: reflections ? 0.84 : 1,
  });
  const ceilMat = new THREE.MeshStandardMaterial({ color: '#f6f2ea', roughness: 1, side: THREE.DoubleSide });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#d9d2c4', roughness: 0.8 });
  const mouldMat = new THREE.MeshStandardMaterial({ color: '#efe8dc', roughness: 0.75 });
  const frameMat = new THREE.MeshStandardMaterial({ color: '#1c1916', roughness: 0.45, metalness: 0.1 });
  const brass = new THREE.MeshStandardMaterial({ color: '#b8904f', metalness: 0.85, roughness: 0.3 });
  const velvet = new THREE.MeshStandardMaterial({ map: T.velvet(), roughness: 0.85 });
  const woodMat = new THREE.MeshStandardMaterial({ map: T.teak([1, 1]), roughness: 0.5 });

  // ── Floor (with a soft mirror underneath on capable devices) ──
  // RingGeometry angle φ maps to our θ as φ = π − θ (floor) and φ = π + θ (ceiling)
  const floorGeo = new THREE.RingGeometry(rIn, rOut, 128, 1, Math.PI - tMax, tMax);
  if (reflections) {
    const mirror = new Reflector(floorGeo, {
      textureWidth: Math.min(1024, innerWidth),
      textureHeight: Math.min(1024, innerHeight),
      color: 0x8a8a8a,
      clipBias: 0.003,
    });
    mirror.rotation.x = -Math.PI / 2;
    mirror.position.set(C.x, -0.004, C.z);
    scene.add(mirror);
    world.mirror = mirror;
  }
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.copy(C);
  scene.add(floor);
  world.floor = floor;

  const ceil = new THREE.Mesh(new THREE.RingGeometry(rIn, rOut, 128, 1, Math.PI, tMax), ceilMat);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(C.x, H, C.z);
  scene.add(ceil);

  // skylight glass (its colour follows the time of day)
  lights.skyMat = new THREE.MeshBasicMaterial({ color: '#fffaf0', side: THREE.DoubleSide });
  const sky = new THREE.Mesh(new THREE.RingGeometry(R - 1.1, R + 1.1, 128, 1, Math.PI + 1.5 / R, tMax - 3 / R), lights.skyMat);
  sky.rotation.x = Math.PI / 2;
  sky.position.set(C.x, H - 0.01, C.z);
  scene.add(sky);

  // ── Curved strips: short straight segments merged into one mesh ──
  function curvedWall(r, thickness, height, y0, mat, t0 = 0, t1 = tMax, overlap = 0.04) {
    const parts = [];
    const n = Math.max(1, Math.ceil(((t1 - t0) * r) / 0.8));
    const dT = (t1 - t0) / n;
    for (let i = 0; i < n; i++) {
      const t = t0 + (i + 0.5) * dT;
      const g = new THREE.BoxGeometry(r * dT + overlap, height, thickness);
      const m = new THREE.Object3D();
      m.position.copy(at(t, r, y0 + height / 2));
      m.lookAt(new THREE.Vector3(C.x, y0 + height / 2, C.z)); // local +z faces the arc centre
      m.updateMatrix();
      parts.push(g.applyMatrix4(m.matrix));
    }
    const mesh = new THREE.Mesh(mergeGeometries(parts), mat);
    scene.add(mesh);
    return mesh;
  }
  curvedWall(rOut + 0.15, 0.3, H, 0, wallMat);
  curvedWall(rIn - 0.15, 0.3, H, 0, wallMat);
  curvedWall(rOut - 0.02, 0.04, 0.14, 0, trimMat);
  curvedWall(rIn + 0.02, 0.04, 0.14, 0, trimMat);

  // soft shading where the walls meet the floor
  const shadeMat = new THREE.MeshBasicMaterial({ map: T.baseShade(), transparent: true, depthWrite: false });
  curvedWall(rOut - 0.045, 0.002, 0.45, 0, shadeMat, 0, tMax, 0); // no overlap: overlapping see-through strips show seams
  curvedWall(rIn + 0.045, 0.002, 0.45, 0, shadeMat, 0, tMax, 0);

  // ── Ceiling mouldings: two-tier cornice + coffered skylight well ──
  for (const [r, sign] of [[rOut, -1], [rIn, 1]]) {
    curvedWall(r + sign * 0.08, 0.16, 0.34, H - 0.34, mouldMat);
    curvedWall(r + sign * 0.17, 0.12, 0.12, H - 0.48, mouldMat);
    curvedWall(r + sign * 0.04, 0.08, 0.06, H - 0.62, mouldMat);
  }
  const t0 = 1.5 / R;
  const t1 = tMax - 1.5 / R;
  curvedWall(R + 1.16, 0.14, 0.32, H - 0.32, mouldMat, t0, t1);
  curvedWall(R - 1.16, 0.14, 0.32, H - 0.32, mouldMat, t0, t1);
  {
    const beams = [];
    for (let s = 1.5; s <= L - 1.5 + 1e-6; s += 2.4) {
      const g = new THREE.BoxGeometry(0.14, 0.26, 2.46);
      const m = new THREE.Object3D();
      m.position.copy(at(s / R, R, H - 0.13));
      m.lookAt(new THREE.Vector3(C.x, H - 0.13, C.z));
      m.updateMatrix();
      beams.push(g.applyMatrix4(m.matrix));
    }
    scene.add(new THREE.Mesh(mergeGeometries(beams), mouldMat));
  }

  // end wall, square to the hall
  const facing = (obj, theta, back = -0.1) => obj.lookAt(at(theta + back / R, R, obj.position.y));
  const endWall = new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, H, 0.3), wallMat);
  endWall.position.copy(at(tMax + 0.15 / R, R, H / 2));
  facing(endWall, tMax);
  scene.add(endWall);

  // Hang something on a curved wall at (theta, radius), facing into the hall.
  function hangOnWall(obj, theta, wallR, y, inset) {
    const outer = wallR > R;
    const r = outer ? wallR - inset : wallR + inset;
    obj.position.copy(at(theta, r, y));
    const towardC = new THREE.Vector3(C.x - obj.position.x, 0, C.z - obj.position.z).normalize();
    const normal = outer ? towardC : towardC.negate();
    obj.lookAt(obj.position.clone().add(normal));
    return normal;
  }

  // ── Pilasters between the paintings ───────────────────────
  {
    const parts = [];
    const piece = (geo, theta, wallR, y, inset) => {
      const o = new THREE.Object3D();
      hangOnWall(o, theta, wallR, y, inset);
      o.updateMatrix();
      parts.push(geo.applyMatrix4(o.matrix));
    };
    const shaftH = H - 0.62 - 0.36;
    for (let s = HALL.firstS - HALL.step; s <= lastS + HALL.step + 1e-6; s += HALL.step) {
      const i = Math.round((s - HALL.firstS) / HALL.step);
      // a pilaster goes on the wall opposite each painting, never behind one
      const wallR = i % 2 === 0 ? rIn : rOut;
      if (s < 2 || s > L - 1.5) continue;
      const t = s / R;
      piece(new THREE.BoxGeometry(0.62, 0.36, 0.12), t, wallR, 0.18, 0.06);
      piece(new THREE.BoxGeometry(0.48, shaftH, 0.07), t, wallR, 0.36 + shaftH / 2, 0.035);
      piece(new THREE.BoxGeometry(0.6, 0.2, 0.12), t, wallR, H - 0.72, 0.06);
    }
    scene.add(new THREE.Mesh(mergeGeometries(parts), mouldMat));
  }

  // ── The grand entrance ────────────────────────────────────
  world.entrance = buildEntrance(scene, { artist, hallWidth: W });
  lights.lanterns = world.entrance.lanterns;
  lights.facade = world.entrance.facadeLight;
  lights.windows = world.entrance.windows;
  lights.scene = scene;

  // ── Upholstered benches along the centre line ─────────────
  const cushionGeo = new RoundedBoxGeometry(0.66, 0.14, 2.1, 3, 0.05);
  for (let s = HALL.firstS + HALL.step * 1.5; s < lastS - 1; s += HALL.step * 4) {
    const t = s / R;
    const g = new THREE.Group();
    g.position.copy(at(t));
    g.lookAt(at(t + 0.1 / R)); // local z along the hall
    const part = (geo, mat, x, y, z) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      g.add(m);
    };
    part(cushionGeo, velvet, 0, 0.5, 0);
    part(new THREE.BoxGeometry(0.62, 0.06, 2.0), woodMat, 0, 0.41, 0);
    for (const x of [-0.25, 0.25])
      for (const z of [-0.9, 0.9]) part(new THREE.CylinderGeometry(0.022, 0.016, 0.38, 10), brass, x, 0.19, z);
    scene.add(g);
  }

  // ── End wall lettering ────────────────────────────────────
  const endSign = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 3),
    new THREE.MeshBasicMaterial({
      transparent: true,
      map: T.lettering({
        w: 2048,
        h: 682,
        lines: [
          { text: artist.studio, font: `italic 400 170px ${T.FONTS.SERIF}`, color: '#2a241f', y: 0.36 },
          { text: 'THANK YOU FOR VISITING', font: `400 48px ${T.FONTS.SANS}`, color: '#7a6e61', y: 0.66, spacing: '16px' },
        ],
      }),
    })
  );
  // same angle as the end wall, just in front of its face (otherwise half of it sinks into the wall)
  endSign.quaternion.copy(endWall.quaternion);
  const wallFront = new THREE.Vector3(0, 0, 1).applyQuaternion(endWall.quaternion);
  endSign.position.copy(endWall.position).addScaledVector(wallFront, 0.15 + 0.02);
  endSign.position.y = 2.2;
  scene.add(endSign);

  // ── Paintings ─────────────────────────────────────────────
  const shadowMat = new THREE.MeshBasicMaterial({ map: T.softShadow(), transparent: true, opacity: 0.5, depthWrite: false });
  const roundShadowMat = new THREE.MeshBasicMaterial({ map: T.softShadow(true), transparent: true, opacity: 0.55, depthWrite: false });
  const postGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.86, 12);
  const postBase = new THREE.CylinderGeometry(0.15, 0.17, 0.04, 24);
  const postTop = new THREE.SphereGeometry(0.05, 16, 12);

  artworks.forEach((art, i) => {
    const tex = textures[i];
    const round = art.shape === 'round';
    const aspect = tex.image.width / tex.image.height;
    const maxSide = round ? 1.4 : 2.1; // a plate is smaller than a canvas
    const w = aspect >= 1 ? maxSide : maxSide * aspect;
    const h = aspect >= 1 ? maxSide / aspect : maxSide;
    // each image already shows the painting's real frame (or a bare canvas), so no mat or drawn frame
    const mat = 0;
    const frame = 0;
    const fw = w + 2 * (mat + frame);
    const fh = h + 2 * (mat + frame);

    const left = i % 2 === 0; // left = outer wall
    const wallR = left ? rOut : rIn;
    const s = HALL.firstS + i * HALL.step;
    const theta = s / R;

    const group = new THREE.Group();
    // inset a little more on the concave outer wall so the frame corners clear it
    const normal = hangOnWall(group, theta, wallR, HALL.artY, left ? 0.04 : 0.01);
    scene.add(group);

    let parts;
    if (round) {
      // a round work (a decorated plate) hangs on the wall as itself: no frame, no mat
      const shadow = new THREE.Mesh(new THREE.PlaneGeometry(fw * 1.3, fh * 1.3), roundShadowMat);
      shadow.position.set(0.02, -0.08, 0.002);
      shadow.renderOrder = -1;
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(w / 2, 96),
        new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: '#f4f4f4', transparent: true, alphaTest: 0.4 })
      );
      disc.position.z = 0.04;
      // thin rim so the plate reads as an object with depth
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, 0.035, 96, 1, true), new THREE.MeshStandardMaterial({ color: '#1d2a5a', roughness: 0.5 }));
      rim.rotation.x = Math.PI / 2;
      rim.position.z = 0.022;
      group.add(shadow, rim, disc);
      parts = [disc];
    } else {
      // soft shadow the frame casts on the wall (light comes from above)
      const shadow = new THREE.Mesh(new THREE.PlaneGeometry(fw * 1.2, fh * 1.16), shadowMat);
      shadow.position.set(0.02, -0.08, 0.002);
      shadow.renderOrder = -1;
      // a solid panel: the image on the front, its sides in the colour of the frame's edge
      const depth = 0.055;
      const side = new THREE.MeshStandardMaterial({ color: edgeColour(tex.image), roughness: 0.6, metalness: 0.15 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), side);
      body.position.z = depth / 2;
      const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: '#f4f4f4' }));
      face.position.z = depth + 0.001;
      group.add(shadow, body, face);
      parts = [body, face];
    }

    // wall label, placed on the wall itself to the visitor's right of the painting
    const label = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.236), new THREE.MeshStandardMaterial({ map: T.plaque(art, i), roughness: 0.8 }));
    const labelOffset = fw / 2 + 0.45;
    const rightDir = new THREE.Vector3(1, 0, 0).applyQuaternion(group.quaternion); // painting's local +x
    const probe = group.position.clone().addScaledVector(rightDir, labelOffset).sub(C);
    const labelTheta = Math.atan2(-probe.z, -probe.x);
    hangOnWall(label, labelTheta, wallR, HALL.artY - 0.35, 0.012);
    scene.add(label);

    // velvet rope in front of works on loan from private collections
    if (!art.available) {
      const tops = [];
      for (const sx of [-1, 1]) {
        const base = group.localToWorld(new THREE.Vector3(sx * (fw / 2 + 0.15), 0, 0.95));
        base.y = 0;
        const add = (geo, m, y) => {
          const mesh = new THREE.Mesh(geo, m);
          mesh.position.set(base.x, y, base.z);
          scene.add(mesh);
        };
        add(postBase, brass, 0.02);
        add(postGeo, brass, 0.47);
        add(postTop, brass, 0.92);
        tops.push(new THREE.Vector3(base.x, 0.86, base.z));
      }
      const mid = tops[0].clone().lerp(tops[1], 0.5);
      mid.y -= 0.2;
      const curve = new THREE.CatmullRomCurve3([tops[0], tops[0].clone().lerp(mid, 0.55).setY(0.74), mid, tops[1].clone().lerp(mid, 0.55).setY(0.74), tops[1]]);
      scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.024, 8), velvet));
    }

    // ceiling spotlight
    const spot = new THREE.SpotLight('#fff0d8', 55, 9, 0.42, 0.55, 1.4);
    spot.position.copy(group.localToWorld(new THREE.Vector3(0, H - HALL.artY - 0.3, 2.4)));
    spot.target.position.copy(group.localToWorld(new THREE.Vector3(0, -0.1, 0)));
    scene.add(spot, spot.target);
    lights.spots.push(spot);

    const center = group.localToWorld(new THREE.Vector3(0, 0, 0.06));
    const p = { index: i, art, group, w: fw, h: fh, center, normal };
    for (const m of [...parts, label]) {
      m.userData.painting = p;
      world.clickables.push(m);
    }
    world.paintings.push(p);
  });

  // Keep a visitor inside the curved hall (mutates and returns `pos`).
  const tMin = 0.8 / R;
  const tEnd = tMax - 1.2 / R;
  world.constrain = (pos) => {
    const dx = pos.x - C.x;
    const dz = pos.z - C.z;
    let r = Math.hypot(dx, dz);
    let t = Math.atan2(-dz, -dx);
    r = THREE.MathUtils.clamp(r, rIn + 0.9, rOut - 0.9);
    t = THREE.MathUtils.clamp(t, tMin, tEnd);
    pos.x = C.x - r * Math.cos(t);
    pos.z = C.z - r * Math.sin(t);
    return pos;
  };
  world.at = at;
  return world;
}
