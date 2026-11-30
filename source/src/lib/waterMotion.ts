/**
 * Water motion for the swim logo.
 *
 * One shared spring simulation drives every logo on the page:
 *  - tilt: the water surface stays level with the ground while the phone
 *    turns. Uses the gravity direction from DeviceMotion (works however the
 *    phone is held), falling back to DeviceOrientation; sloshes past the
 *    level before settling;
 *  - heave: the water bounces when the page is scrolled;
 *  - impulses: moving the cursor across the logo or tapping it.
 *
 * iOS needs permission for motion sensors, and only grants the request from a
 * tap, so the page asks on taps until iOS gives an answer.
 */

export interface WaterState {
  /** surface angle, degrees (SVG rotate: positive = clockwise) */
  angle: number;
  /** vertical offset of the surface, logo units */
  heave: number;
  /** 0…1 how agitated the water is (wave height) */
  energy: number;
}

export interface SensorDebug {
  reduceMotion: boolean;
  needsPermission: boolean;
  permission: 'not-needed' | 'not-asked' | 'asking' | 'granted' | 'denied' | 'error';
  motionEvents: number;
  orientationEvents: number;
  source: 'none' | 'gravity' | 'orientation';
  gx: number | null;
  gy: number | null;
  gamma: number | null;
  beta: number | null;
  target: number;
  angle: number;
  lastError: string;
}

type Listener = (s: WaterState) => void;
type PermissionFn = () => Promise<string>;

const MAX_TILT = 28;
const MAX_HEAVE = 18;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const DEG = 180 / Math.PI;

function screenAngle(): number {
  const a = window.screen?.orientation?.angle ?? (window as unknown as { orientation?: number }).orientation ?? 0;
  return ((a % 360) + 360) % 360;
}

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
  private gSign = 0; // gravity sign convention (differs between iOS and Android)
  private gSignSure = false;
  private damping = 0.09;
  private listeners = new Set<Listener>();
  private debugListeners = new Set<() => void>();

  readonly debug: SensorDebug = {
    reduceMotion: false,
    needsPermission: false,
    permission: 'not-needed',
    motionEvents: 0,
    orientationEvents: 0,
    source: 'none',
    gx: null,
    gy: null,
    gamma: null,
    beta: null,
    target: 0,
    angle: 0,
    lastError: '',
  };

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    this.start();
    return () => {
      this.listeners.delete(fn);
    };
  }

  onDebug(fn: () => void): () => void {
    this.debugListeners.add(fn);
    return () => {
      this.debugListeners.delete(fn);
    };
  }

  /** Push the water sideways (pointer movement, taps). */
  impulse(tilt: number, heave = 0) {
    this.vel = clamp(this.vel + tilt, -6, 6);
    this.heaveVel = clamp(this.heaveVel + heave, -8, 8);
    this.kick();
  }

  /** Ask for motion access. Must run inside a tap/click handler on iOS. */
  requestPermission = (force = false) => {
    const d = this.debug;
    if (!d.needsPermission || d.permission === 'asking') return;
    if (!force && (d.permission === 'granted' || d.permission === 'denied')) return;
    const W = window as unknown as {
      DeviceMotionEvent?: { requestPermission?: PermissionFn };
      DeviceOrientationEvent?: { requestPermission?: PermissionFn };
    };
    const calls: Promise<string>[] = [];
    try {
      // Both calls start synchronously, inside the tap.
      if (typeof W.DeviceMotionEvent?.requestPermission === 'function') calls.push(W.DeviceMotionEvent.requestPermission());
      if (typeof W.DeviceOrientationEvent?.requestPermission === 'function') calls.push(W.DeviceOrientationEvent.requestPermission());
    } catch (err) {
      d.permission = 'error';
      d.lastError = String(err);
      this.emitDebug();
      return;
    }
    d.permission = 'asking';
    this.emitDebug();
    Promise.allSettled(calls).then((results) => {
      const states = results.map((r) => (r.status === 'fulfilled' ? r.value : 'error'));
      if (states.includes('granted')) {
        d.permission = 'granted';
        this.removeAskListeners();
      } else if (states.includes('denied')) {
        d.permission = 'denied';
        this.removeAskListeners();
      } else {
        // Usually "must be called from a user gesture" (e.g. the tap was a scroll): ask again on the next tap.
        d.permission = 'error';
        const rej = results.find((r) => r.status === 'rejected') as PromiseRejectedResult | undefined;
        d.lastError = rej ? String(rej.reason?.message ?? rej.reason) : 'no answer';
      }
      this.emitDebug();
    });
  };

  private askOnTap = () => this.requestPermission(false);
  private removeAskListeners() {
    window.removeEventListener('click', this.askOnTap, true);
    window.removeEventListener('touchend', this.askOnTap, true);
  }

  private start() {
    if (this.started || typeof window === 'undefined') return;
    this.started = true;
    const d = this.debug;
    // "Reduce motion": the water still follows the phone (the visitor moves it),
    // but without sloshing, and scrolling doesn't shake it.
    d.reduceMotion = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    this.damping = d.reduceMotion ? 0.45 : 0.09;

    this.lastScrollY = window.scrollY;
    if (!d.reduceMotion) window.addEventListener('scroll', this.onScroll, { passive: true });

    // Android (and iOS once allowed) deliver these events.
    window.addEventListener('devicemotion', this.onMotion);
    window.addEventListener('deviceorientation', this.onOrientation);

    const W = window as unknown as {
      DeviceMotionEvent?: { requestPermission?: PermissionFn };
      DeviceOrientationEvent?: { requestPermission?: PermissionFn };
    };
    d.needsPermission =
      typeof W.DeviceMotionEvent?.requestPermission === 'function' || typeof W.DeviceOrientationEvent?.requestPermission === 'function';
    if (d.needsPermission) {
      d.permission = 'not-asked';
      window.addEventListener('click', this.askOnTap, true);
      window.addEventListener('touchend', this.askOnTap, true);
    }
    this.emitDebug();
  }

  private setTarget(deg: number) {
    // Light smoothing against sensor jitter.
    this.target = this.target * 0.6 + clamp(deg, -MAX_TILT, MAX_TILT) * 0.4;
    this.debug.target = this.target;
    this.kick();
  }

  private onMotion = (e: DeviceMotionEvent) => {
    const g = e.accelerationIncludingGravity;
    const d = this.debug;
    if (!g || g.x == null || g.y == null) return;
    d.motionEvents++;
    if (d.permission === 'error' || d.permission === 'not-asked') d.permission = d.needsPermission ? 'granted' : d.permission;

    // Device axes → screen axes (x right, y up), for the current screen rotation.
    const a = (screenAngle() * Math.PI) / 180;
    const sx = g.x * Math.cos(a) - g.y * Math.sin(a);
    const sy = g.x * Math.sin(a) + g.y * Math.cos(a);
    d.gx = +sx.toFixed(2);
    d.gy = +sy.toFixed(2);

    const inPlane = Math.hypot(sx, sy);
    if (!this.gSignSure && Math.abs(sy) > 4) {
      if (d.beta != null && screenAngle() === 0 && Math.abs(d.beta) > 35) {
        // Orientation says which end is up: settles the convention for good.
        this.gSign = Math.sign(sy) * Math.sign(d.beta);
        this.gSignSure = true;
      } else if (!this.gSign) {
        this.gSign = Math.sign(sy); // assume the phone is held top-up
      }
    }
    if (inPlane < 2.2 || !this.gSign) {
      // Lying flat: no "down" on the screen, let the water settle level.
      if (inPlane < 2.2 && d.source === 'gravity') this.setTarget(0);
      if ((d.motionEvents & 15) === 0) this.emitDebug();
      return;
    }
    d.source = 'gravity';
    const nx = sx * this.gSign;
    const ny = sy * this.gSign;
    // Surface stays level with the ground: it turns opposite to the phone.
    this.setTarget(Math.atan2(nx, ny) * DEG);
    if ((d.motionEvents & 7) === 0) this.emitDebug();
  };

  private onOrientation = (e: DeviceOrientationEvent) => {
    const d = this.debug;
    if (e.gamma == null || e.beta == null) return;
    d.orientationEvents++;
    d.gamma = Math.round(e.gamma);
    d.beta = Math.round(e.beta);
    if (d.permission === 'error' || d.permission === 'not-asked') d.permission = d.needsPermission ? 'granted' : d.permission;
    if (d.source === 'gravity') return; // gravity is the better signal when present
    d.source = 'orientation';
    const so = screenAngle();
    let tilt = e.gamma;
    if (so === 90) tilt = -e.beta;
    else if (so === 270) tilt = e.beta;
    else if (so === 180) tilt = -e.gamma;
    this.setTarget(-tilt);
    if ((d.orientationEvents & 7) === 0) this.emitDebug();
  };

  private onScroll = () => {
    const y = window.scrollY;
    const dy = y - this.lastScrollY;
    this.lastScrollY = y;
    this.heaveVel = clamp(this.heaveVel + clamp(dy * 0.06, -3, 3), -8, 8);
    this.vel = clamp(this.vel + clamp(dy * 0.012, -0.6, 0.6), -6, 6);
    this.kick();
  };

  private emitDebug() {
    this.debug.angle = +this.angle.toFixed(1);
    this.debugListeners.forEach((fn) => fn());
  }

  private kick() {
    if (this.raf || this.listeners.size === 0) return;
    this.lastT = performance.now();
    this.raf = requestAnimationFrame(this.step);
  }

  private step = (t: number) => {
    const f = clamp((t - this.lastT) / 16.67, 0.25, 3);
    this.lastT = t;

    // Underdamped springs: overshoot a little, then settle (a slosh).
    this.vel += ((this.target - this.angle) * 0.05 - this.vel * this.damping) * f;
    this.angle = clamp(this.angle + this.vel * f, -MAX_TILT - 8, MAX_TILT + 8);
    this.heaveVel += (-this.heave * 0.07 - this.heaveVel * 0.12) * f;
    this.heave = clamp(this.heave + this.heaveVel * f, -MAX_HEAVE, MAX_HEAVE);

    this.debug.angle = this.angle;
    const energy = clamp(Math.abs(this.vel) * 0.35 + Math.abs(this.heaveVel) * 0.12, 0, 1);
    const state = { angle: this.angle, heave: this.heave, energy };
    this.listeners.forEach((fn) => fn(state));

    const settled =
      Math.abs(this.target - this.angle) < 0.02 && Math.abs(this.vel) < 0.01 && Math.abs(this.heave) < 0.02 && Math.abs(this.heaveVel) < 0.01;
    this.raf = settled ? 0 : requestAnimationFrame(this.step);
  };
}

export const waterMotion = new WaterMotion();
