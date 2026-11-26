import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as T from './textures.js';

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
export function buildGallery(scene, artworks, textures, artist) {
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

  const world = { paintings: [], clickables: [], floor: null, length: L, center: C };

  scene.background = new THREE.Color('#14110e');

  // ── Lights ────────────────────────────────────────────────
  scene.add(new THREE.HemisphereLight('#fff6ea', '#8a7660', 2.4));
  scene.add(new THREE.AmbientLight('#fff8ee', 0.5));
  for (let s = 4; s < L - 2; s += 9) {
    const p = new THREE.PointLight('#fff1dc', 22, 16, 2);
    p.position.copy(at(s / R, R, H - 0.4));
    scene.add(p);
  }

  // ── Materials ─────────────────────────────────────────────
  const wallMat = new THREE.MeshStandardMaterial({ map: T.plaster([1, 4]), roughness: 0.95 });
  const floorTile = (2 * rOut) / 5;
  const floorMat = new THREE.MeshStandardMaterial({ map: T.woodFloor([floorTile, floorTile]), roughness: 0.55 });
  const ceilMat = new THREE.MeshStandardMaterial({ color: '#f6f2ea', roughness: 1, side: THREE.DoubleSide });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#d9d2c4', roughness: 0.8 });
  const frameMat = new THREE.MeshStandardMaterial({ color: '#1c1916', roughness: 0.45, metalness: 0.1 });
  const matboardMat = new THREE.MeshStandardMaterial({ color: '#faf8f3', roughness: 0.9 });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#8a5a36', roughness: 0.6 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#231f1b', roughness: 0.5 });

  const box = (w, h, d, mat, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    scene.add(m);
    return m;
  };

  // ── Floor, ceiling, skylight (ring sectors) ──────────────
  // RingGeometry angle φ maps to our θ as φ = π − θ (floor) and φ = π + θ (ceiling)
  const floor = new THREE.Mesh(new THREE.RingGeometry(rIn, rOut, 128, 1, Math.PI - tMax, tMax), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.copy(C);
  scene.add(floor);
  world.floor = floor;

  const ceil = new THREE.Mesh(new THREE.RingGeometry(rIn, rOut, 128, 1, Math.PI, tMax), ceilMat);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(C.x, H, C.z);
  scene.add(ceil);

  const sky = new THREE.Mesh(
    new THREE.RingGeometry(R - 1.1, R + 1.1, 128, 1, Math.PI + 1.5 / R, tMax - 3 / R),
    new THREE.MeshBasicMaterial({ color: '#fffaf0', side: THREE.DoubleSide })
  );
  sky.rotation.x = Math.PI / 2;
  sky.position.set(C.x, H - 0.01, C.z);
  scene.add(sky);

  // ── Curved walls: short straight segments merged into one mesh each ──
  function curvedWall(r, thickness, height, y0, mat) {
    const parts = [];
    const n = Math.ceil((tMax * r) / 0.8);
    const dT = tMax / n;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) * dT;
      const g = new THREE.BoxGeometry(r * dT + 0.04, height, thickness);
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

  // end wall, square to the hall
  const facing = (obj, theta, back = -0.1) => obj.lookAt(at(theta + back / R, R, obj.position.y));
  const endWall = box(W + 0.6, H, 0.3, wallMat, 0, 0, 0);
  endWall.position.copy(at(tMax + 0.15 / R, R, H / 2));
  facing(endWall, tMax);

  // ── Entrance facade with doorway (at θ = 0, the plane z = 0) ──
  const doorW = 3.2;
  const doorH = 3.5;
  const side = (W - doorW) / 2;
  const facadeMat = new THREE.MeshStandardMaterial({ color: '#e8e2d6', roughness: 0.9 });
  box(side + 0.3, H, 0.4, facadeMat, -(doorW / 2 + side / 2) - 0.15, H / 2, 0.2);
  box(side + 0.3, H, 0.4, facadeMat, doorW / 2 + side / 2 + 0.15, H / 2, 0.2);
  box(doorW, H - doorH, 0.4, facadeMat, 0, doorH + (H - doorH) / 2, 0.2);
  box(0.12, doorH, 0.5, darkMat, -doorW / 2 - 0.06, doorH / 2, 0.2);
  box(0.12, doorH, 0.5, darkMat, doorW / 2 + 0.06, doorH / 2, 0.2);
  box(doorW + 0.24, 0.12, 0.5, darkMat, 0, doorH + 0.06, 0.2);

  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 1.2),
    new THREE.MeshBasicMaterial({
      transparent: true,
      map: T.lettering({
        w: 2048,
        h: 352,
        lines: [
          { text: artist.studio.toUpperCase(), font: `500 150px ${T.FONTS.SERIF}`, color: '#2a241f', y: 0.42, spacing: '28px' },
          { text: artist.tagline.toUpperCase(), font: `400 44px ${T.FONTS.SANS}`, color: '#7a6e61', y: 0.86, spacing: '14px' },
        ],
      }),
    })
  );
  sign.position.set(0, doorH + 0.78, 0.41);
  scene.add(sign);

  const court = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), new THREE.MeshStandardMaterial({ map: T.stone([10, 4]), roughness: 0.9 }));
  court.rotation.x = -Math.PI / 2;
  court.position.set(0, -0.001, 8);
  scene.add(court);

  const facadeLight = new THREE.SpotLight('#ffe7c4', 90, 20, 0.7, 0.7, 1.6);
  facadeLight.position.set(0, 0.4, 7);
  facadeLight.target.position.set(0, 3.6, 0.4);
  scene.add(facadeLight, facadeLight.target);

  for (const x of [-4, 4]) {
    box(0.08, 2.6, 0.08, darkMat, x, 1.3, 4);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffe2b0' }));
    bulb.position.set(x, 2.7, 4);
    scene.add(bulb);
    const pl = new THREE.PointLight('#ffd9a0', 6, 8, 2);
    pl.position.copy(bulb.position);
    scene.add(pl);
  }

  // ── Benches along the centre line ────────────────────────
  for (let s = HALL.firstS + HALL.step * 1.5; s < lastS - 1; s += HALL.step * 4) {
    const t = s / R;
    const g = new THREE.Group();
    g.position.copy(at(t));
    g.lookAt(at(t + 0.1 / R)); // local z along the hall
    const part = (w, h, d, mat, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      g.add(m);
    };
    part(0.7, 0.08, 2.2, woodMat, 0, 0.46, 0);
    part(0.6, 0.42, 0.08, darkMat, 0, 0.21, -0.9);
    part(0.6, 0.42, 0.08, darkMat, 0, 0.21, 0.9);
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
  endSign.position.copy(at(tMax - 0.01 / R, R, 2.2));
  facing(endSign, tMax, -1);

  // ── Paintings ─────────────────────────────────────────────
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

  artworks.forEach((art, i) => {
    const tex = textures[i];
    const aspect = tex.image.width / tex.image.height;
    const maxSide = 2.1;
    const w = aspect >= 1 ? maxSide : maxSide * aspect;
    const h = aspect >= 1 ? maxSide / aspect : maxSide;
    const mat = 0.12;
    const frame = 0.07;
    const fw = w + 2 * (mat + frame);

    const left = i % 2 === 0; // left = outer wall
    const wallR = left ? rOut : rIn;
    const s = HALL.firstS + i * HALL.step;
    const theta = s / R;

    const group = new THREE.Group();
    // inset a little more on the concave outer wall so the frame corners clear it
    const normal = hangOnWall(group, theta, wallR, HALL.artY, left ? 0.04 : 0.01);
    scene.add(group);

    const frameMesh = new THREE.Mesh(new THREE.BoxGeometry(fw, h + 2 * (mat + frame), 0.06), frameMat);
    frameMesh.position.z = 0.03;
    const board = new THREE.Mesh(new THREE.PlaneGeometry(w + 2 * mat, h + 2 * mat), matboardMat);
    board.position.z = 0.061;
    const canvasMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: '#f4f4f4' })
    );
    canvasMesh.position.z = 0.063;
    group.add(frameMesh, board, canvasMesh);

    // wall label, placed on the wall itself to the visitor's right of the painting
    const label = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.236), new THREE.MeshStandardMaterial({ map: T.plaque(art, i), roughness: 0.8 }));
    const labelOffset = fw / 2 + 0.45;
    const rightDir = new THREE.Vector3(1, 0, 0).applyQuaternion(group.quaternion); // painting's local +x
    const probe = group.position.clone().addScaledVector(rightDir, labelOffset).sub(C);
    const labelTheta = Math.atan2(-probe.z, -probe.x);
    hangOnWall(label, labelTheta, wallR, HALL.artY - 0.35, 0.012);
    scene.add(label);

    // ceiling spotlight
    const spot = new THREE.SpotLight('#fff0d8', 55, 9, 0.42, 0.55, 1.4);
    spot.position.copy(group.localToWorld(new THREE.Vector3(0, H - HALL.artY - 0.3, 2.4)));
    spot.target.position.copy(group.localToWorld(new THREE.Vector3(0, -0.1, 0)));
    scene.add(spot, spot.target);

    const center = group.localToWorld(new THREE.Vector3(0, 0, 0.06));
    const p = { index: i, art, group, w: fw, h: h + 2 * (mat + frame), center, normal };
    for (const m of [frameMesh, board, canvasMesh, label]) {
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

