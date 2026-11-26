import * as THREE from 'three';
import * as T from './textures.js';

// Gallery dimensions (metres)
export const HALL = {
  width: 11,
  height: 5,
  firstZ: -7.6, // z of the first painting
  step: 3.2, // z distance between consecutive paintings (alternating walls)
  eye: 1.65,
  artY: 1.75,
};

const WALL = '#f2eee5';

/**
 * Builds the whole exhibition. `textures` are pre-loaded artwork textures.
 * Returns everything the app needs to interact with the world.
 */
export function buildGallery(scene, artworks, textures, artist) {
  const W = HALL.width;
  const H = HALL.height;
  const lastZ = HALL.firstZ - (artworks.length - 1) * HALL.step;
  const L = -lastZ + 7; // hall length (hall runs from z=0 to z=-L)
  const world = { paintings: [], clickables: [], floor: null, length: L };

  scene.background = new THREE.Color('#14110e');

  // ── Lights ────────────────────────────────────────────────
  scene.add(new THREE.HemisphereLight('#fff6ea', '#8a7660', 2.4));
  scene.add(new THREE.AmbientLight('#fff8ee', 0.5));

  // Skylight glow along the ceiling
  for (let z = -4; z > -L + 2; z -= 9) {
    const p = new THREE.PointLight('#fff1dc', 22, 16, 2);
    p.position.set(0, H - 0.4, z);
    scene.add(p);
  }

  // ── Materials ─────────────────────────────────────────────
  const wallMat = new THREE.MeshStandardMaterial({ map: T.plaster([4, 2]), roughness: 0.95 });
  const floorMat = new THREE.MeshStandardMaterial({ map: T.woodFloor([W / 5, L / 5]), roughness: 0.55, metalness: 0.0 });
  const ceilMat = new THREE.MeshStandardMaterial({ color: '#f6f2ea', roughness: 1 });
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

  // ── Hall shell ────────────────────────────────────────────
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, L), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -L / 2);
  scene.add(floor);
  world.floor = floor;

  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, L), ceilMat);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, H, -L / 2);
  scene.add(ceil);

  // Skylight strip
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, L - 3),
    new THREE.MeshBasicMaterial({ color: '#fffaf0' })
  );
  sky.rotation.x = Math.PI / 2;
  sky.position.set(0, H - 0.01, -L / 2);
  scene.add(sky);

  box(0.3, H, L, wallMat, -W / 2 - 0.15, H / 2, -L / 2); // left
  box(0.3, H, L, wallMat, W / 2 + 0.15, H / 2, -L / 2); // right
  box(W + 0.6, H, 0.3, wallMat, 0, H / 2, -L - 0.15); // end
  // baseboards
  box(0.04, 0.14, L, trimMat, -W / 2 + 0.02, 0.07, -L / 2);
  box(0.04, 0.14, L, trimMat, W / 2 - 0.02, 0.07, -L / 2);
  box(W, 0.14, 0.04, trimMat, 0, 0.07, -L + 0.02);

  // ── Entrance facade with doorway ─────────────────────────
  const doorW = 3.2;
  const doorH = 3.5;
  const side = (W - doorW) / 2;
  const facadeMat = new THREE.MeshStandardMaterial({ color: '#e8e2d6', roughness: 0.9 });
  box(side + 0.3, H, 0.4, facadeMat, -(doorW / 2 + side / 2) - 0.15, H / 2, 0.2);
  box(side + 0.3, H, 0.4, facadeMat, doorW / 2 + side / 2 + 0.15, H / 2, 0.2);
  box(doorW, H - doorH, 0.4, facadeMat, 0, doorH + (H - doorH) / 2, 0.2);
  // door frame
  box(0.12, doorH, 0.5, darkMat, -doorW / 2 - 0.06, doorH / 2, 0.2);
  box(0.12, doorH, 0.5, darkMat, doorW / 2 + 0.06, doorH / 2, 0.2);
  box(doorW + 0.24, 0.12, 0.5, darkMat, 0, doorH + 0.06, 0.2);

  // sign above the door (outside)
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

  // courtyard outside
  const court = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), new THREE.MeshStandardMaterial({ map: T.stone([10, 4]), roughness: 0.9 }));
  court.rotation.x = -Math.PI / 2;
  court.position.set(0, -0.001, 8);
  scene.add(court);

  const facadeLight = new THREE.SpotLight('#ffe7c4', 90, 20, 0.7, 0.7, 1.6);
  facadeLight.position.set(0, 0.4, 7);
  facadeLight.target.position.set(0, 3.6, 0.4);
  scene.add(facadeLight, facadeLight.target);

  // lamp posts in the courtyard
  for (const x of [-4, 4]) {
    box(0.08, 2.6, 0.08, darkMat, x, 1.3, 4);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffe2b0' }));
    bulb.position.set(x, 2.7, 4);
    scene.add(bulb);
    const pl = new THREE.PointLight('#ffd9a0', 6, 8, 2);
    pl.position.copy(bulb.position);
    scene.add(pl);
  }

  // ── Benches ───────────────────────────────────────────────
  for (let z = HALL.firstZ - HALL.step * 1.5; z > lastZ + 1; z -= HALL.step * 4) {
    box(0.7, 0.08, 2.2, woodMat, 0, 0.46, z);
    box(0.6, 0.42, 0.08, darkMat, 0, 0.21, z - 0.9);
    box(0.6, 0.42, 0.08, darkMat, 0, 0.21, z + 0.9);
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
  endSign.position.set(0, 2.2, -L + 0.01);
  scene.add(endSign);

  // ── Paintings ─────────────────────────────────────────────
  artworks.forEach((art, i) => {
    const tex = textures[i];
    const aspect = tex.image.width / tex.image.height;
    // longest side ≈ 2.1m, keeps landscape & portrait balanced
    const maxSide = 2.1;
    const w = aspect >= 1 ? maxSide : maxSide * aspect;
    const h = aspect >= 1 ? maxSide / aspect : maxSide;
    const mat = 0.12; // passe-partout
    const frame = 0.07;

    const left = i % 2 === 0;
    const z = HALL.firstZ - i * HALL.step;
    const group = new THREE.Group();
    group.position.set(left ? -W / 2 + 0.01 : W / 2 - 0.01, HALL.artY, z);
    group.rotation.y = left ? Math.PI / 2 : -Math.PI / 2;
    scene.add(group);

    const frameMesh = new THREE.Mesh(new THREE.BoxGeometry(w + 2 * (mat + frame), h + 2 * (mat + frame), 0.06), frameMat);
    frameMesh.position.z = 0.03;
    const board = new THREE.Mesh(new THREE.PlaneGeometry(w + 2 * mat, h + 2 * mat), matboardMat);
    board.position.z = 0.061;
    const canvasMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: '#f4f4f4' })
    );
    canvasMesh.position.z = 0.063;
    group.add(frameMesh, board, canvasMesh);

    // wall label
    const label = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.236), new THREE.MeshStandardMaterial({ map: T.plaque(art, i), roughness: 0.8 }));
    label.position.set(w / 2 + mat + frame + 0.45, -0.35, 0.012);
    group.add(label);

    // spotlight from the ceiling
    const spot = new THREE.SpotLight('#fff0d8', 55, 9, 0.42, 0.55, 1.4);
    const spotPos = new THREE.Vector3(0, H - HALL.artY - 0.3, 2.4);
    spot.position.copy(group.localToWorld(spotPos.clone()));
    spot.target.position.copy(group.localToWorld(new THREE.Vector3(0, -0.1, 0)));
    scene.add(spot, spot.target);

    // world-space helpers for the camera
    const center = group.localToWorld(new THREE.Vector3(0, 0, 0.06));
    const normal = new THREE.Vector3(left ? 1 : -1, 0, 0);

    const p = { index: i, art, group, w: w + 2 * (mat + frame), h: h + 2 * (mat + frame), center, normal };
    for (const m of [frameMesh, board, canvasMesh, label]) {
      m.userData.painting = p;
      world.clickables.push(m);
    }
    world.paintings.push(p);
  });

  world.bounds = { minX: -W / 2 + 0.9, maxX: W / 2 - 0.9, minZ: -L + 1.2, maxZ: -0.8 };
  return world;
}
