import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';

const cn = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');

export interface PhoneScreen {
  /** Stable key for the screen; defaults to `src`. */
  id?: string;
  alt: string;
  /** An image of the screen. */
  src?: string;
  /** Or a screen built in code, which stays sharp at any size. It fills the phone's screen and gets `still` when motion is reduced. */
  Screen?: React.ComponentType<{ still?: boolean }>;
}

const screenKey = (screen: PhoneScreen) => screen.id ?? screen.src ?? screen.alt;

const ScreenContent = ({ screen, still }: { screen: PhoneScreen; still: boolean }) =>
  screen.Screen ? (
    <div role="img" aria-label={screen.alt} className="phone3d-fill">
      <screen.Screen still={still} />
    </div>
  ) : (
    <img src={screen.src} alt={screen.alt} draggable={false} />
  );

interface Phone3DProps {
  /** App screens, in the order they play. With an empty list the phone shows `fallback`. */
  screens: PhoneScreen[];
  /** Shown on the screen while there are no screens, for example a logo. */
  fallback?: React.ReactNode;
  /** Milliseconds each screen stays before the next one is swiped in. */
  interval?: number;
  /** Called with the position of the screen now showing, so a caption can follow it. */
  onScreenChange?: (index: number) => void;
  /** Degrees the phone rests turned to the side, like a product shot: negative shows its right edge, positive its left. */
  yaw?: number;
  /** Set the width with the `--pw` custom property, for example `.hero { --pw: 320px; }`. */
  className?: string;
}

// The frame is a stack of thin slabs between the back and the glass, so the edge shows when the phone turns.
const SLABS = 12;
const slabs = Array.from({ length: SLABS }, (_, i) => ({
  // The glass sits at depth 0, so the screen is drawn at its exact size when the phone faces forward; the body goes back from there.
  z: (i / (SLABS - 1)) * 0.94 - 1,
  // Brighter in the middle of the edge, like a rounded titanium band.
  light: 13 + Math.round(17 * Math.sin((Math.PI * i) / (SLABS - 1))),
}));

// Everything is sized from --pw (the phone's width).
const PHONE_3D_STYLES = `
:where(.phone3d) { --pw: 280px; }
.phone3d { --ph-t: calc(var(--pw) * 0.042); --ph-r: calc(var(--pw) * 0.1625); position: relative; width: var(--pw); aspect-ratio: 1 / 2.165; }
.phone3d, .phone3d * { box-sizing: border-box; }
.phone3d { flex: none; }
.phone3d-fill { position: absolute; inset: 0; }
.phone3d-fallback { display: flex; width: 100%; height: 100%; align-items: center; justify-content: center; }
.phone3d-fade { opacity: 0; transition: opacity 0.7s ease-in-out; }
.phone3d-fade.is-on { opacity: 1; }
.phone3d-layer { position: absolute; inset: 0; transform-style: preserve-3d; }
.phone3d-stage { perspective: 1200px; }
/* Rotation is written from script. A CSS animation or will-change here makes the browser rasterise the screen at low resolution. */
.phone3d-spin { transform-origin: 50% 50% calc(var(--ph-t) * -0.5); transform: rotateX(calc(var(--ph-rx, 0) * 1deg)) rotateY(calc(var(--ph-ry, 0) * 1deg)); }
.phone3d-slab { position: absolute; inset: 0; border-radius: var(--ph-r); border: calc(var(--pw) * 0.02) solid; }
.phone3d-button { position: absolute; width: calc(var(--pw) * 0.014); border-radius: 2px; background: hsl(240 3% 24%); }
.phone3d-front { position: absolute; inset: 0; transform: translateZ(0); backface-visibility: hidden; border-radius: var(--ph-r); padding: calc(var(--pw) * 0.012); background: linear-gradient(145deg, hsl(240 3% 34%), hsl(240 4% 12%) 38%, hsl(240 3% 20%) 70%, hsl(240 3% 30%)); }
.phone3d-bezel { width: 100%; height: 100%; border-radius: calc(var(--ph-r) - var(--pw) * 0.012); padding: calc(var(--pw) * 0.022); background: #000; }
.phone3d-screen { position: relative; width: 100%; height: 100%; overflow: hidden; isolation: isolate; transform: translateZ(0); backface-visibility: hidden; border-radius: calc(var(--ph-r) - var(--pw) * 0.034); background: #000; }
/* clip-path trims the corners and camera cutout baked into a screenshot. */
.phone3d-shot { position: absolute; inset: 0; overflow: hidden; }
.phone3d-shot img { display: block; width: 100%; height: 100%; object-fit: cover; image-rendering: auto; backface-visibility: hidden; clip-path: inset(var(--phone-crop, 2.6%) 0 0 0 round calc(var(--pw) * 0.08)); }
.phone3d-island { position: absolute; z-index: 3; top: 1.5%; left: 50%; width: 30%; height: 3.7%; transform: translateX(-50%); border-radius: 999px; background: #000; }
.phone3d-touch { position: absolute; z-index: 2; top: 70%; left: 50%; width: calc(var(--pw) * 0.1); height: calc(var(--pw) * 0.1); margin-left: calc(var(--pw) * -0.05); border-radius: 999px; background: rgb(255 255 255 / 0.28); border: 1px solid rgb(255 255 255 / 0.55); box-shadow: 0 0 0 6px rgb(255 255 255 / 0.06); pointer-events: none; }
.phone3d-glare { position: absolute; z-index: 4; inset: -10% -15% -10% 70%; pointer-events: none; background: linear-gradient(105deg, transparent 38%, rgb(255 255 255 / 0.015) 44%, rgb(255 255 255 / 0.04) 48%, rgb(255 255 255 / 0.015) 52%, transparent 58%); animation: phone3d-glare 12s ease-in-out infinite; }
.phone3d-shadow-wrap { position: absolute; left: 6%; right: 6%; bottom: -8%; height: 9%; }
.phone3d-shadow { width: 100%; height: 100%; border-radius: 50%; background: radial-gradient(closest-side, rgb(0 0 0 / 0.38), rgb(0 0 0 / 0.16) 50%, transparent); transform: translateX(calc(var(--ph-ry, 0) * -0.3%)) scaleX(calc(1 - var(--ph-turn, 0) * 0.004)); }
.phone3d[data-active="false"] .phone3d-glare { animation-play-state: paused; }
.phone3d[data-still="true"] .phone3d-glare { animation: none; }
.phone3d[data-still="true"] .phone3d-spin, .phone3d[data-still="true"] .phone3d-shadow, .phone3d[data-still="true"] .phone3d-shadow-wrap { transform: none; }
@keyframes phone3d-glare { 0%, 100% { transform: translateX(-12%); } 50% { transform: translateX(12%); } }
@media (prefers-reduced-motion: reduce) {
  .phone3d .phone3d-glare { animation: none; }
  .phone3d .phone3d-spin, .phone3d .phone3d-shadow, .phone3d .phone3d-shadow-wrap { transform: none; }
}
`;

const useReducedMotion = () => {
  const [reduced, setReduced] = React.useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  React.useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq?.addEventListener) return;
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
};

// How long the phone stays turned halfway to the front after a new screen arrives, before it goes back to its angled pose.
const FORWARD_MS = 1000;
// The resting pose is angled like a product shot, tipped back by this many degrees.
const REST_LIFT = 8;
// On top of the pose the phone sways slowly: this many degrees each way, one full sway in SWAY_PERIOD_S.
const SWAY_TURN = 8;
const SWAY_LIFT = 3;
const SWAY_PERIOD_S = 7;
// How far the cursor can turn the phone, in degrees.
const CURSOR_TURN = 10;
const CURSOR_LIFT = 6;
// While a new screen arrives the phone turns this share of the way to facing forward, so the screen stays readable.
const FRONT_SHARE = 0.5;
const SPRING = { type: 'spring' as const, stiffness: 260, damping: 26, mass: 0.9 };
const TOUCH = {
  idle: { opacity: 0, scale: 1.4, y: '0%', transition: { duration: 0 } },
  press: { opacity: [0, 1, 1], scale: [1.4, 1, 0.75], y: '0%', transition: { duration: 0.3, times: [0, 0.5, 1] } },
  swipe: { opacity: [1, 1, 0], scale: 0.75, y: '-650%', transition: { duration: 0.2, ease: 'easeOut' as const } },
};

const PRESS_MS = 300;

// A phone in CSS 3D that swipes through a list of screens.
export const Phone3D = ({ screens, fallback, interval = 2800, onScreenChange, yaw = -20, className }: Phone3DProps) => {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [active, setActive] = React.useState(false);
  const [index, setIndex] = React.useState(0);
  const [touch, setTouch] = React.useState<keyof typeof TOUCH>('idle');
  const [pose, setPose] = React.useState<'front' | 'angled'>('angled');
  const count = screens.length;
  const poseRef = React.useRef(pose);
  poseRef.current = pose;
  const yawRef = React.useRef(yaw);
  yawRef.current = yaw;
  const tiltRef = React.useRef({ x: 0, y: 0 });
  const angleRef = React.useRef({ ry: 0, rx: 0 });
  const current = count ? screens[index % count] : null;

  // Nothing runs while the phone is off screen.
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setActive(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { threshold: 0.1 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const onScreenChangeRef = React.useRef(onScreenChange);
  onScreenChangeRef.current = onScreenChange;
  React.useEffect(() => {
    if (count) onScreenChangeRef.current?.(index % count);
  }, [index, count]);

  React.useEffect(() => {
    for (const screen of screens) if (screen.src) new Image().src = screen.src;
  }, [screens]);

  // One cycle per screen: wait, a finger presses, then swipes up to the next screen.
  React.useEffect(() => {
    if (!active || count < 2) return;
    const next = () => setIndex((i) => (i + 1) % count);
    if (reduced) {
      const id = setTimeout(next, interval);
      return () => clearTimeout(id);
    }
    setPose('front');
    const timers = [
      setTimeout(() => setTouch('idle'), 250),
      setTimeout(() => setPose('angled'), Math.min(FORWARD_MS, interval / 2)),
      setTimeout(() => setTouch('press'), interval - PRESS_MS),
      setTimeout(() => {
        setTouch('swipe');
        next();
      }, interval),
    ];
    return () => timers.forEach(clearTimeout);
  }, [active, count, reduced, interval, index]);

  // Ease toward the current pose each frame.
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el || reduced || !active) return;
    const angle = angleRef.current;
    let last = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const phase = (now / 1000 / SWAY_PERIOD_S) * Math.PI * 2;
      const front = count > 1 && poseRef.current === 'front';
      const share = front ? 1 - FRONT_SHARE : 1;
      const settle = front ? 0.16 : 0.4;
      const ry = (yawRef.current + SWAY_TURN * Math.sin(phase)) * share + tiltRef.current.x * CURSOR_TURN;
      const rx = (REST_LIFT + SWAY_LIFT * Math.cos(phase)) * share - tiltRef.current.y * CURSOR_LIFT;
      const k = 1 - Math.exp(-dt / settle);
      angle.ry += (ry - angle.ry) * k;
      angle.rx += (rx - angle.rx) * k;
      // Exactly zero when facing forward, so the screen lands on whole pixels.
      el.style.setProperty('--ph-ry', Math.abs(angle.ry) < 0.1 ? '0' : angle.ry.toFixed(2));
      el.style.setProperty('--ph-rx', Math.abs(angle.rx) < 0.1 ? '0' : angle.rx.toFixed(2));
      el.style.setProperty('--ph-turn', Math.abs(angle.ry).toFixed(1));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, reduced, count]);

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = rootRef.current;
    if (!el || reduced || event.pointerType !== 'mouse') return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
    const y = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
    tiltRef.current = { x, y };
  };
  const onPointerLeave = () => {
    tiltRef.current = { x: 0, y: 0 };
  };

  return (
    <div ref={rootRef} data-testid="phone-3d" data-active={active} data-still={reduced} data-pose={count < 2 ? 'idle' : pose} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave} className={cn('phone3d', className)}>
      <style dangerouslySetInnerHTML={{ __html: PHONE_3D_STYLES }} />
      <div aria-hidden="true" className="phone3d-shadow-wrap">
        <div className="phone3d-shadow" />
      </div>
      <div className="phone3d-layer phone3d-stage">
        <div className="phone3d-layer phone3d-spin">
          {slabs.map((slab, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="phone3d-slab"
              style={{ transform: `translateZ(calc(var(--ph-t) * ${slab.z.toFixed(3)}))`, borderColor: `hsl(240 3% ${slab.light}%)`, background: i === 0 ? 'hsl(240 4% 10%)' : undefined }}
            />
          ))}
          <span aria-hidden="true" className="phone3d-button" style={{ right: 'calc(var(--pw) * -0.009)', top: '27%', height: '11%' }} />
          <span aria-hidden="true" className="phone3d-button" style={{ left: 'calc(var(--pw) * -0.009)', top: '21%', height: '6%' }} />
          <span aria-hidden="true" className="phone3d-button" style={{ left: 'calc(var(--pw) * -0.009)', top: '29%', height: '6%' }} />
          <div className="phone3d-front">
            <div className="phone3d-bezel">
              <div data-testid="phone-3d-screen" className="phone3d-screen">
                {!current ? (
                  <div className="phone3d-fallback">{fallback}</div>
                ) : reduced ? (
                  screens.map((screen, i) => (
                    <div key={screenKey(screen)} aria-hidden={i !== index} className={cn('phone3d-shot phone3d-fade', i === index && 'is-on')}>
                      <ScreenContent screen={screen} still />
                    </div>
                  ))
                ) : (
                  <>
                    <AnimatePresence initial={false}>
                      <motion.div key={screenKey(current)} initial={{ y: '100%' }} animate={{ y: '0%' }} exit={{ y: '-100%' }} transition={SPRING} className="phone3d-shot">
                        <ScreenContent screen={current} still={false} />
                      </motion.div>
                    </AnimatePresence>
                    {count > 1 ? <motion.span aria-hidden="true" className="phone3d-touch" initial="idle" animate={touch} variants={TOUCH} /> : null}
                  </>
                )}
                <span aria-hidden="true" className="phone3d-island" />
                <span aria-hidden="true" className="phone3d-glare" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
