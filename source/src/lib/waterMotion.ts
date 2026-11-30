/**
 * Water motion for the swim logo.
 *
 * One shared spring simulation drives every logo on the page:
 *  - impulses: tapping the logo or moving the cursor across it makes the water
 *    slosh, overshoot a little and settle;
 *  - heave: the water bounces gently when the page is scrolled.
 *
 * No device sensors are used, so the site never asks for motion permission.
 */

export interface WaterState {
  /** surface angle, degrees (SVG rotate: positive = clockwise) */
  angle: number;
  /** vertical offset of the surface, logo units */
  heave: number;
  /** 0…1 how agitated the water is (wave height) */
  energy: number;
}

type Listener = (s: WaterState) => void;

const MAX_TILT = 28;
const MAX_HEAVE = 18;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

class WaterMotion {
  private angle = 0;
  private vel = 0;
  private heave = 0;
  private heaveVel = 0;
  private lastScrollY = 0;
  private lastT = 0;
  private raf = 0;
  private started = false;
  private listeners = new Set<Listener>();

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    this.start();
    return () => {
      this.listeners.delete(fn);
    };
  }

  /** Push the water sideways (taps, pointer movement). */
  impulse(tilt: number, heave = 0) {
    this.vel = clamp(this.vel + tilt, -6, 6);
    this.heaveVel = clamp(this.heaveVel + heave, -8, 8);
    this.kick();
  }

  private start() {
    if (this.started || typeof window === 'undefined') return;
    this.started = true;
    // "Reduce motion": scrolling doesn't shake the water.
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    this.lastScrollY = window.scrollY;
    window.addEventListener('scroll', this.onScroll, { passive: true });
  }

  private onScroll = () => {
    const y = window.scrollY;
    const dy = y - this.lastScrollY;
    this.lastScrollY = y;
    this.heaveVel = clamp(this.heaveVel + clamp(dy * 0.06, -3, 3), -8, 8);
    this.vel = clamp(this.vel + clamp(dy * 0.012, -0.6, 0.6), -6, 6);
    this.kick();
  };

  private kick() {
    if (this.raf || this.listeners.size === 0) return;
    this.lastT = performance.now();
    this.raf = requestAnimationFrame(this.step);
  }

  private step = (t: number) => {
    const f = clamp((t - this.lastT) / 16.67, 0.25, 3);
    this.lastT = t;

    // Underdamped springs back to level: overshoot a little, then settle (a slosh).
    this.vel += (-this.angle * 0.05 - this.vel * 0.09) * f;
    this.angle = clamp(this.angle + this.vel * f, -MAX_TILT, MAX_TILT);
    this.heaveVel += (-this.heave * 0.07 - this.heaveVel * 0.12) * f;
    this.heave = clamp(this.heave + this.heaveVel * f, -MAX_HEAVE, MAX_HEAVE);

    const energy = clamp(Math.abs(this.vel) * 0.35 + Math.abs(this.heaveVel) * 0.12, 0, 1);
    const state = { angle: this.angle, heave: this.heave, energy };
    this.listeners.forEach((fn) => fn(state));

    const settled = Math.abs(this.angle) < 0.02 && Math.abs(this.vel) < 0.01 && Math.abs(this.heave) < 0.02 && Math.abs(this.heaveVel) < 0.01;
    this.raf = settled ? 0 : requestAnimationFrame(this.step);
  };
}

export const waterMotion = new WaterMotion();
