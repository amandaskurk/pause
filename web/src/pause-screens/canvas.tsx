import * as React from 'react';
import { Activity, Archive, BatteryFull, Home, Settings, Signal, Wifi } from 'lucide-react';

import { PAUSE_CANVAS_HEIGHT, PAUSE_CANVAS_WIDTH, PAUSE_SCREEN_STYLES } from './styles';

export interface PauseScreenProps {
  /** Show the finished state with nothing moving, for visitors who asked for less motion. */
  still?: boolean;
}

const TABS = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'pulse', label: 'Pulse', Icon: Activity },
  { id: 'vault', label: 'Vault', Icon: Archive },
  { id: 'settings', label: 'Settings', Icon: Settings },
] as const;

export type PauseTab = (typeof TABS)[number]['id'];

interface PauseCanvasProps extends PauseScreenProps {
  /** The active tab; leave out on full screen moments (breathing, check in) to hide the tab bar. */
  tab?: PauseTab;
  children: React.ReactNode;
}

// Screens are laid out at 390 x 844 and scaled to the parent's width. The parent must be positioned.
export const PauseCanvas = ({ tab, still, children }: PauseCanvasProps) => {
  const fitRef = React.useRef<HTMLDivElement>(null);
  const [box, setBox] = React.useState({ scale: 1, height: PAUSE_CANVAS_HEIGHT });

  React.useLayoutEffect(() => {
    const el = fitRef.current;
    if (!el) return;
    const measure = () => {
      if (!el.clientWidth) return;
      const scale = el.clientWidth / PAUSE_CANVAS_WIDTH;
      setBox({ scale, height: el.clientHeight / scale });
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={fitRef} className="pz-fit">
      <style dangerouslySetInnerHTML={{ __html: PAUSE_SCREEN_STYLES }} />
      <div className="pz" data-still={still ? 'true' : 'false'} style={{ height: box.height, transform: `scale(${box.scale})` }}>
        <div className="pz-status">
          <span>9:41</span>
          <span className="pz-status-icons">
            <Signal size={16} strokeWidth={2.5} />
            <Wifi size={16} strokeWidth={2.5} />
            <BatteryFull size={22} strokeWidth={2} />
          </span>
        </div>
        {children}
        {tab ? (
          <div className="pz-tabs">
            {TABS.map(({ id, label, Icon }) => (
              <span key={id} className="pz-tab" data-on={id === tab}>
                <Icon size={21} strokeWidth={1.5} />
                {label}
              </span>
            ))}
          </div>
        ) : null}
        <div className="pz-homebar">
          <span />
        </div>
      </div>
    </div>
  );
};

/** True shortly after the screen appears (or at once when still), to start an animation from its first state. */
export const useStarted = (still: boolean | undefined, delay = 60) => {
  const [started, setStarted] = React.useState(Boolean(still));
  React.useEffect(() => {
    if (still) return setStarted(true);
    const id = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(id);
  }, [still, delay]);
  return started;
};

/** A number from 0 to 1 that eases up over `duration` ms after `delay`; 1 at once when still. */
export const useProgress = (still: boolean | undefined, duration: number, delay = 0) => {
  const [value, setValue] = React.useState(still ? 1 : 0);
  React.useEffect(() => {
    if (still) return setValue(1);
    let frame = 0;
    const start = performance.now() + delay;
    const tick = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - start) / duration));
      setValue(t);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [still, duration, delay]);
  return value;
};
