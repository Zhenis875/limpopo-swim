/**
 * Water motion for the swim logo.
 *
 * One shared spring simulation drives every logo on the page:
 *  - tilt: follows the phone's left–right tilt (DeviceOrientation), so the
 *    water stays level with the ground while the phone turns, and sloshes
 *    past it before settling;
 *  - heave: the water bounces when the page is scrolled;
 *  - impulses: moving the cursor across the logo or tapping it.
 *
 * Where the motion sensor is unavailable (desktop, a sandboxed preview, or
 * permission declined), scroll and pointer impulses still work.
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

const MAX_TILT = 24;
const MAX_HEAVE = 18;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

class WaterMotion {
  private angle = 0;
  private vel = 0;
  private target = 0;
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

  /** Push the water sideways (pointer movement, taps). */
  impulse(tilt: number, heave = 0) {
    this.vel = clamp(this.vel + tilt, -6, 6);
    this.heaveVel = clamp(this.heaveVel + heave, -8, 8);
    this.kick();
  }

  private start() {
    if (this.started || typeof window === 'undefined') return;
    this.started = true;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    this.lastScrollY = window.scrollY;
    window.addEventListener('scroll', this.onScroll, { passive: true });

    const DOE = (window as unknown as { DeviceOrientationEvent?: { requestPermission?: () => Promise<string> } })
      .DeviceOrientationEvent;
    if (!DOE) return;
    // Android delivers events right away; iOS only after permission.
    window.addEventListener('deviceorientation', this.onOrientation);
    if (typeof DOE.requestPermission === 'function') {
      // iOS asks for motion access, and only from a tap.
      const ask = () => {
        DOE.requestPermission!()
          .then((state) => {
            if (state === 'granted') window.addEventListener('deviceorientation', this.onOrientation);
          })
          .catch(() => {});
      };
      window.addEventListener('touchend', ask, { once: true, passive: true });
    }
  }

  private onOrientation = (e: DeviceOrientationEvent) => {
    if (e.gamma == null || e.beta == null) return;
    const so = window.screen?.orientation?.angle ?? (window as unknown as { orientation?: number }).orientation ?? 0;
    // Left–right tilt relative to the screen as the person holds it.
    let tilt = e.gamma;
    if (so === 90) tilt = -e.beta;
    else if (so === -90 || so === 270) tilt = e.beta;
    else if (so === 180) tilt = -e.gamma;
    // The surface stays level with the ground, so on screen it turns the other way.
    this.target = clamp(-tilt, -MAX_TILT, MAX_TILT);
    this.kick();
  };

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

    // Underdamped springs: overshoot a little, then settle (a slosh).
    this.vel += ((this.target - this.angle) * 0.05 - this.vel * 0.09) * f;
    this.angle = clamp(this.angle + this.vel * f, -MAX_TILT - 8, MAX_TILT + 8);
    this.heaveVel += (-this.heave * 0.07 - this.heaveVel * 0.12) * f;
    this.heave = clamp(this.heave + this.heaveVel * f, -MAX_HEAVE, MAX_HEAVE);

    const energy = clamp(Math.abs(this.vel) * 0.35 + Math.abs(this.heaveVel) * 0.12, 0, 1);
    const state = { angle: this.angle, heave: this.heave, energy };
    this.listeners.forEach((fn) => fn(state));

    const settled =
      Math.abs(this.target - this.angle) < 0.02 && Math.abs(this.vel) < 0.01 && Math.abs(this.heave) < 0.02 && Math.abs(this.heaveVel) < 0.01;
    this.raf = settled ? 0 : requestAnimationFrame(this.step);
  };
}

export const waterMotion = new WaterMotion();
