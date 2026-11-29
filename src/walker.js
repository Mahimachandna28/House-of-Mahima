import * as THREE from 'three';

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // easeInOutCubic
const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

function polar(from, to, c) {
  const p0 = Math.atan2(from.z - c.z, from.x - c.x);
  const p1 = Math.atan2(to.z - c.z, to.x - c.x);
  return {
    c,
    r0: Math.hypot(from.x - c.x, from.z - c.z),
    r1: Math.hypot(to.x - c.x, to.z - c.z),
    p0,
    dp: wrapAngle(p1 - p0),
  };
}

/**
 * First-person "visitor": drag to look, keys / wheel to walk,
 * plus scripted, eased camera flights (enter, walk-to, view painting).
 */
export class Walker {
  constructor(camera, dom) {
    this.camera = camera;
    this.dom = dom;
    this.pos = camera.position.clone();
    this.yaw = 0;
    this.pitch = 0;
    this.vel = new THREE.Vector3();
    this.keys = new Set();
    this.enabled = false;
    this.constrain = null; // fn(pos) keeping the visitor inside the hall
    this.flight = null;
    this.drag = null;
    this.moved = 0; // pointer travel of the current press, to tell clicks from drags

    // One finger / mouse drag = look around. Two fingers = pinch to walk
    // (spread apart to step forward, pinch together to step back).
    this.touches = new Map();
    this.pinch = null;
    const pinchDist = () => {
      const [a, b] = [...this.touches.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };

    dom.addEventListener('pointerdown', (e) => {
      this.touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.touches.size === 2) {
        this.pinch = pinchDist();
        this.drag = null;
        this.moved = 999; // a pinch is never a tap
        return;
      }
      if (this.touches.size > 2) return;
      this.drag = { x: e.clientX, y: e.clientY, id: e.pointerId, touch: e.pointerType === 'touch' };
      this.moved = 0;
    });
    window.addEventListener('pointermove', (e) => {
      const t = this.touches.get(e.pointerId);
      if (t) {
        t.x = e.clientX;
        t.y = e.clientY;
      }
      if (this.pinch !== null && this.touches.size === 2) {
        const d = pinchDist();
        if (this.enabled && !this.flight) this.vel.addScaledVector(this.forward(), (d - this.pinch) * 0.09);
        this.pinch = d;
        return;
      }
      if (!this.drag || e.pointerId !== this.drag.id) return;
      const dx = e.clientX - this.drag.x;
      const dy = e.clientY - this.drag.y;
      this.moved += Math.abs(dx) + Math.abs(dy);
      this.drag.x = e.clientX;
      this.drag.y = e.clientY;
      if (!this.enabled || this.flight) return;
      const k = this.drag.touch ? 0.006 : 0.0035;
      this.yaw += dx * k;
      this.pitch = THREE.MathUtils.clamp(this.pitch + dy * k, -0.7, 0.6);
    });
    const up = (e) => {
      this.touches.delete(e.pointerId);
      if (this.touches.size < 2) this.pinch = null;
      // after a pinch, carry on looking with the remaining finger without a jump
      if (this.touches.size === 1 && !this.drag) {
        const [[id, p]] = [...this.touches.entries()];
        this.drag = { x: p.x, y: p.y, id, touch: true };
      } else if (!this.touches.size || e.pointerId === this.drag?.id) this.drag = null;
    };
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);

    window.addEventListener('keydown', (e) => {
      if (e.target instanceof HTMLInputElement) return;
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());

    dom.addEventListener(
      'wheel',
      (e) => {
        if (!this.enabled || this.flight) return;
        e.preventDefault();
        const f = this.forward();
        this.vel.addScaledVector(f, -e.deltaY * 0.012);
      },
      { passive: false }
    );
  }

  forward() {
    return new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
  }

  /** set yaw/pitch so the camera looks at a world point from `from` */
  static anglesTo(from, target) {
    const d = target.clone().sub(from).normalize();
    return { yaw: Math.atan2(-d.x, -d.z), pitch: Math.asin(d.y) };
  }

  /** Eased camera move. With `arcCenter`, the path swings around that point
   *  (so walks follow the curved hall instead of cutting through its wall). */
  flyTo(pos, yaw, pitch = 0, duration = 1.4, arcCenter = null) {
    if (this.flight) this.flight.resolve();
    this.vel.set(0, 0, 0);
    return new Promise((resolve) => {
      this.flight = {
        from: { pos: this.pos.clone(), yaw: this.yaw, pitch: this.pitch },
        to: { pos: pos.clone(), yaw: this.yaw + wrapAngle(yaw - this.yaw), pitch },
        t: 0,
        duration,
        arc: arcCenter && polar(this.pos, pos, arcCenter),
        resolve,
      };
    });
  }

  update(dt) {
    if (this.flight) {
      const f = this.flight;
      f.t = Math.min(1, f.t + dt / f.duration);
      const k = ease(f.t);
      if (f.arc) {
        const a = f.arc;
        const r = THREE.MathUtils.lerp(a.r0, a.r1, k);
        const phi = a.p0 + a.dp * k;
        this.pos.set(a.c.x + r * Math.cos(phi), THREE.MathUtils.lerp(f.from.pos.y, f.to.pos.y, k), a.c.z + r * Math.sin(phi));
      } else this.pos.lerpVectors(f.from.pos, f.to.pos, k);
      this.yaw = THREE.MathUtils.lerp(f.from.yaw, f.to.yaw, k);
      this.pitch = THREE.MathUtils.lerp(f.from.pitch, f.to.pitch, k);
      // gentle footstep bob while walking
      this.pos.y += Math.sin(k * Math.PI * 6) * 0.012 * Math.sin(k * Math.PI);
      if (f.t >= 1) {
        this.flight = null;
        f.resolve();
      }
    } else if (this.enabled) {
      const k = this.keys;
      const fwd = this.forward();
      const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
      const acc = new THREE.Vector3();
      if (k.has('KeyW') || k.has('ArrowUp')) acc.add(fwd);
      if (k.has('KeyS') || k.has('ArrowDown')) acc.sub(fwd);
      if (k.has('KeyD')) acc.add(right);
      if (k.has('KeyA')) acc.sub(right);
      if (k.has('ArrowLeft')) this.yaw += 1.6 * dt;
      if (k.has('ArrowRight')) this.yaw -= 1.6 * dt;
      const speed = k.has('ShiftLeft') || k.has('ShiftRight') ? 5.5 : 3;
      if (acc.lengthSq()) this.vel.lerp(acc.normalize().multiplyScalar(speed), 1 - Math.exp(-8 * dt));
      else this.vel.multiplyScalar(Math.exp(-6 * dt));
      this.pos.addScaledVector(this.vel, dt);
      if (this.constrain) this.constrain(this.pos);
    }
    this.camera.position.copy(this.pos);
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
  }
}
