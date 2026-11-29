import * as THREE from 'three';
import * as T from './textures.js';

/*
 * The grand entrance: a sandstone facade with a Mughal (ogee) arched doorway,
 * pillars, steps, brass lanterns, the House of Mahima crest, and carved teak
 * double doors that swing open into the hall.
 * The facade's inner face is the plane z = 0; the hall runs into −z.
 */

// Ogee arch outline. Draws the left side from the ground up to the apex.
function archLeft(path, hw, springY, apexY, cx = 0) {
  const d = apexY - springY;
  path.lineTo(cx - hw, springY);
  path.bezierCurveTo(cx - hw, springY + 0.5 * d, cx - 0.62 * hw, springY + 0.66 * d, cx - 0.3 * hw, springY + 0.74 * d);
  path.bezierCurveTo(cx - 0.12 * hw, springY + 0.8 * d, cx - 0.03 * hw, springY + 0.88 * d, cx, apexY);
}
function archRight(path, hw, springY, apexY, cx = 0) {
  const d = apexY - springY;
  path.bezierCurveTo(cx + 0.03 * hw, springY + 0.88 * d, cx + 0.12 * hw, springY + 0.8 * d, cx + 0.3 * hw, springY + 0.74 * d);
  path.bezierCurveTo(cx + 0.62 * hw, springY + 0.66 * d, cx + hw, springY + 0.5 * d, cx + hw, springY);
  path.lineTo(cx + hw, 0);
}
function archPath(PathType, hw, springY, apexY) {
  const p = new PathType();
  p.moveTo(-hw, 0);
  archLeft(p, hw, springY, apexY);
  archRight(p, hw, springY, apexY);
  p.lineTo(-hw, 0);
  return p;
}

export function buildEntrance(scene, { artist, hallWidth }) {
  const FW = 30; // facade width: wide enough to hide the curving hall behind it
  const FH = 7.8; // facade height
  const DEPTH = 0.5;
  const hw = 1.6; // half the doorway width
  const springY = 3.0;
  const apexY = 4.55;
  const STEP = 0.15; // two steps up from the courtyard

  const stoneMat = new THREE.MeshStandardMaterial({ map: T.sandstone([0.25, 0.25]), roughness: 0.92 });
  const trimMat = new THREE.MeshStandardMaterial({ map: T.sandstone([0.5, 0.5], '#c9a979'), roughness: 0.8 });
  const brass = new THREE.MeshStandardMaterial({ color: '#b8904f', metalness: 0.85, roughness: 0.32 });
  const teakMat = new THREE.MeshStandardMaterial({ map: T.teak([0.6, 0.3]), roughness: 0.55 });
  const teakDark = new THREE.MeshStandardMaterial({ map: T.teak([0.6, 0.3]), color: '#8a6a55', roughness: 0.6 });

  const add = (geo, mat, x, y, z, parent = scene) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };

  // ── Facade wall with the arched opening ───────────────
  const wall = new THREE.Shape();
  wall.moveTo(-FW / 2, 0);
  wall.lineTo(FW / 2, 0);
  wall.lineTo(FW / 2, FH);
  wall.lineTo(-FW / 2, FH);
  wall.lineTo(-FW / 2, 0);
  wall.holes.push(archPath(THREE.Path, hw, springY, apexY));
  add(new THREE.ExtrudeGeometry(wall, { depth: DEPTH, bevelEnabled: false, curveSegments: 24 }), stoneMat, 0, 0, 0);

  // raised arch surround
  const ring = archPath(THREE.Shape, hw + 0.3, springY, apexY + 0.36);
  ring.holes.push(archPath(THREE.Path, hw, springY, apexY));
  add(new THREE.ExtrudeGeometry(ring, { depth: DEPTH + 0.2, bevelEnabled: false, curveSegments: 24 }), trimMat, 0, 0, -0.05);
  // fine brass inlay line inside the surround
  const inlay = archPath(THREE.Shape, hw + 0.06, springY, apexY + 0.07);
  inlay.holes.push(archPath(THREE.Path, hw + 0.02, springY, apexY + 0.02));
  add(new THREE.ExtrudeGeometry(inlay, { depth: DEPTH + 0.24, bevelEnabled: false, curveSegments: 24 }), brass, 0, 0, -0.07);

  // cornice + plinth bands
  add(new THREE.BoxGeometry(FW + 0.4, 0.32, DEPTH + 0.4), trimMat, 0, FH - 0.16, DEPTH / 2);
  add(new THREE.BoxGeometry(FW + 0.2, 0.12, DEPTH + 0.25), trimMat, 0, FH - 0.5, DEPTH / 2);
  add(new THREE.BoxGeometry(FW, 0.5, DEPTH + 0.12), trimMat, 0, 0.25, DEPTH / 2);

  // ── Pillars either side of the arch ───────────────────
  for (const sx of [-1, 1]) {
    const x = sx * 2.55;
    add(new THREE.BoxGeometry(0.78, 0.5, 0.78), trimMat, x, 0.25, DEPTH + 0.3);
    add(new THREE.CylinderGeometry(0.22, 0.25, 3.9, 24), trimMat, x, 0.5 + 1.95, DEPTH + 0.3);
    add(new THREE.CylinderGeometry(0.3, 0.22, 0.22, 24), trimMat, x, 4.51, DEPTH + 0.3); // capital flare
    add(new THREE.BoxGeometry(0.74, 0.22, 0.74), trimMat, x, 4.73, DEPTH + 0.3);
    add(new THREE.TorusGeometry(0.235, 0.03, 8, 32), brass, x, 0.62, DEPTH + 0.3).rotation.x = Math.PI / 2;
    add(new THREE.TorusGeometry(0.225, 0.03, 8, 32), brass, x, 4.32, DEPTH + 0.3).rotation.x = Math.PI / 2;
    // little domed finial (chhatri) on top of each pillar
    add(new THREE.SphereGeometry(0.26, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), trimMat, x, 4.84, DEPTH + 0.3);
    add(new THREE.ConeGeometry(0.05, 0.3, 12), brass, x, 5.25, DEPTH + 0.3);
  }

  // ── Steps up from the courtyard ──────────────────────
  add(new THREE.BoxGeometry(7.2, STEP, 1.1), trimMat, 0, -STEP / 2, DEPTH + 0.55);
  add(new THREE.BoxGeometry(8.0, STEP, 1.5), trimMat, 0, -STEP * 1.5, DEPTH + 0.75);

  // ── Crest + name above the door ───────────────────────
  const crest = add(
    new THREE.PlaneGeometry(6.4, 3.2),
    new THREE.MeshStandardMaterial({ map: T.crestSign(artist.studio, artist.tagline), transparent: true, roughness: 0.6, metalness: 0.1 }),
    0,
    6.22,
    DEPTH + 0.01
  );
  crest.renderOrder = 1;

  // ── Jali window niches either side ────────────────────
  const jaliMat = new THREE.MeshStandardMaterial({ map: T.jali(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 });
  jaliMat.map.repeat.set(1, 1.6);
  const niche = new THREE.MeshStandardMaterial({ color: '#3a2a1e', emissive: '#ffb45c', emissiveIntensity: 0, roughness: 1 });
  for (const sx of [-1, 1])
    for (const x of [sx * 5.6, sx * 9.4]) {
      const nhw = 0.78;
      const base = 1.1;
      const shape = archPath(THREE.Shape, nhw + 0.24, 2.35, 3.35);
      shape.holes.push(archPath(THREE.Path, nhw, 2.35, 3.15));
      add(new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: false, curveSegments: 16 }), trimMat, x, base, DEPTH);
      // the recess behind the lattice glows at night like a lit room
      const back = add(new THREE.ShapeGeometry(archPath(THREE.Shape, nhw, 2.35, 3.15), 16), niche, x, base, DEPTH + 0.01);
      const lattice = add(new THREE.ShapeGeometry(archPath(THREE.Shape, nhw, 2.35, 3.15), 16), jaliMat, x, base, DEPTH + 0.1);
      // planar UVs: the lattice fills the arch
      const uv = lattice.geometry.attributes.uv;
      const pos = lattice.geometry.attributes.position;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + nhw) / (2 * nhw), pos.getY(i) / 3.15);
      back.userData.windowGlow = true;
      add(new THREE.BoxGeometry(2 * nhw + 0.6, 0.12, 0.34), trimMat, x, base - 0.06, DEPTH + 0.12); // sill
    }

  // ── Planters with clipped topiary beside the steps ────
  const urnMat = new THREE.MeshStandardMaterial({ color: '#c9a979', roughness: 0.7 });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#3d5a34', roughness: 0.95 });
  for (const sx of [-1, 1]) {
    const x = sx * 4.6;
    const z = DEPTH + 2.2;
    const y0 = -STEP * 2;
    add(new THREE.CylinderGeometry(0.42, 0.3, 0.7, 24), urnMat, x, y0 + 0.35, z);
    add(new THREE.TorusGeometry(0.42, 0.04, 8, 32), brass, x, y0 + 0.7, z).rotation.x = Math.PI / 2;
    add(new THREE.SphereGeometry(0.62, 20, 14), leafMat, x, y0 + 1.25, z);
    add(new THREE.SphereGeometry(0.42, 18, 12), leafMat, x, y0 + 1.95, z);
    add(new THREE.SphereGeometry(0.24, 14, 10), leafMat, x, y0 + 2.45, z);
  }

  // ── Brass lanterns ────────────────────────────────────
  const lanterns = [];
  const glass = new THREE.MeshStandardMaterial({ color: '#ffd9a0', emissive: '#ffb860', emissiveIntensity: 1.6, transparent: true, opacity: 0.92 });
  for (const sx of [-1, 1]) {
    const x = sx * 3.55;
    add(new THREE.BoxGeometry(0.06, 0.06, 0.55), brass, x, 3.62, DEPTH + 0.27); // wall bracket
    add(new THREE.CylinderGeometry(0.012, 0.012, 0.3), brass, x, 3.47, DEPTH + 0.52);
    add(new THREE.ConeGeometry(0.2, 0.18, 6), brass, x, 3.25, DEPTH + 0.52);
    add(new THREE.CylinderGeometry(0.15, 0.13, 0.42, 6), glass, x, 2.95, DEPTH + 0.52);
    add(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 6), brass, x, 2.72, DEPTH + 0.52);
    const light = new THREE.PointLight('#ffc27a', 6, 9, 2);
    light.position.set(x, 2.95, DEPTH + 0.8);
    scene.add(light);
    lanterns.push({ light, glass });
  }

  // ── Carved teak double doors ─────────────────────────
  // Each leaf hangs from a hinge group at the jamb so it can swing inwards.
  const leafShape = new THREE.Shape();
  leafShape.moveTo(-hw, 0);
  archLeft(leafShape, hw, springY, apexY);
  leafShape.lineTo(0, 0);
  leafShape.lineTo(-hw, 0);
  const leafGeo = new THREE.ExtrudeGeometry(leafShape, { depth: 0.1, bevelEnabled: false, curveSegments: 20 });
  leafGeo.translate(hw - 0.01, 0, -0.05); // hinge edge at x = 0

  const stud = new THREE.SphereGeometry(0.022, 10, 8);
  function leaf(side) {
    const hinge = new THREE.Group();
    hinge.position.set(side * -hw, 0, DEPTH / 2);
    scene.add(hinge);
    const body = new THREE.Group();
    if (side === -1) body.scale.x = -1; // the right leaf is a mirror of the left
    hinge.add(body);
    body.add(new THREE.Mesh(leafGeo, teakMat));
    // carved panels on both faces
    for (const face of [1, -1]) {
      const z = face * 0.055;
      for (const [y, h] of [[0.55, 0.8], [1.55, 1.0], [2.7, 0.9]]) {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(1.12, h, 0.025), teakMat);
        frame.position.set(hw / 2 + 0.02, y, z);
        const inset = new THREE.Mesh(new THREE.BoxGeometry(0.9, h - 0.2, 0.03), teakDark);
        inset.position.set(hw / 2 + 0.02, y, z + face * 0.006);
        body.add(frame, inset);
      }
      // rows of brass studs on the rails
      for (const y of [1.06, 2.16, 3.26]) {
        for (let x = 0.2; x < hw - 0.1; x += 0.2) {
          const s = new THREE.Mesh(stud, brass);
          s.position.set(x, y, z + face * 0.012);
          body.add(s);
        }
      }
      // ring handle near the meeting edge
      const ringH = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.014, 8, 24), brass);
      ringH.position.set(hw - 0.22, 1.35, z + face * 0.03);
      const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 16), brass);
      boss.rotation.x = Math.PI / 2;
      boss.position.set(hw - 0.22, 1.45, z + face * 0.02);
      body.add(ringH, boss);
    }
    return hinge;
  }
  const doors = [leaf(1), leaf(-1)];

  let openAmt = 0;
  const OPEN = 1.42; // radians: a little short of square, clear of the doorway
  function setDoors(t) {
    openAmt = THREE.MathUtils.clamp(t, 0, 1);
    const e = openAmt < 0.5 ? 2 * openAmt * openAmt : 1 - Math.pow(-2 * openAmt + 2, 2) / 2;
    doors[0].rotation.y = e * OPEN;
    doors[1].rotation.y = -e * OPEN;
  }

  // ── Courtyard ─────────────────────────────────────────
  const court = new THREE.Mesh(new THREE.PlaneGeometry(44, 18), new THREE.MeshStandardMaterial({ map: T.stone([11, 4.5]), roughness: 0.88 }));
  court.rotation.x = -Math.PI / 2;
  court.position.set(0, -STEP * 2, 9 + DEPTH);
  scene.add(court);

  const facadeLight = new THREE.SpotLight('#ffe2b8', 120, 24, 0.62, 0.75, 1.5);
  facadeLight.position.set(0, 0.2, 9);
  facadeLight.target.position.set(0, 4.6, DEPTH);
  scene.add(facadeLight, facadeLight.target);

  return {
    lanterns,
    windows: niche,
    facadeLight,
    setDoors,
    get doorsOpen() {
      return openAmt;
    },
    groundY: -STEP * 2,
    width: FW,
    height: FH,
    hallWidth,
  };
}
