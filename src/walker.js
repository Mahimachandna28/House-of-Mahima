import * as THREE from 'three';

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // easeInOutCubic
const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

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
    this.bounds = null;
    this.flight = null;
    this.drag = null;
    this.moved = 0; // pointer travel of the current press, to tell clicks from drags

    dom.addEventListener('pointerdown', (e) => {
      this.drag = { x: e.clientX, y: e.clientY, id: e.pointerId, touch: e.pointerType === 'touch' };
      this.moved = 0;
    });
    window.addEventListener('pointermove', (e) => {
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
    window.addEventListener('pointerup', () => (this.drag = null));
    window.addEventListener('pointercancel', () => (this.drag = null));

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

  flyTo(pos, yaw, pitch = 0, duration = 1.4) {
    if (this.flight) this.flight.resolve();
    this.vel.set(0, 0, 0);
    return new Promise((resolve) => {
      this.flight = {
        from: { pos: this.pos.clone(), yaw: this.yaw, pitch: this.pitch },
        to: { pos: pos.clone(), yaw: this.yaw + wrapAngle(yaw - this.yaw), pitch },
        t: 0,
        duration,
        resolve,
      };
    });
  }

  update(dt) {
    if (this.flight) {
      const f = this.flight;
      f.t = Math.min(1, f.t + dt / f.duration);
      const k = ease(f.t);
      this.pos.lerpVectors(f.from.pos, f.to.pos, k);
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
      if (this.bounds) {
        const b = this.bounds;
        this.pos.x = THREE.MathUtils.clamp(this.pos.x, b.minX, b.maxX);
        this.pos.z = THREE.MathUtils.clamp(this.pos.z, b.minZ, b.maxZ);
      }
    }
    this.camera.position.copy(this.pos);
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
  }
}
