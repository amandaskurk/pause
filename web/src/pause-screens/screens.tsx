import * as React from 'react';
import { BatteryLow, Check, CloudLightning, Flame, Heart, Lock, Smile, Wind, Zap } from 'lucide-react';

import { PauseCanvas, type PauseScreenProps, useProgress, useStarted } from './canvas';

// Copy rule for every screen: describe behaviour only. No health, medical or brain claims.
// Timing rule: each screen's highlight lands well inside PAUSE_SCREEN_INTERVAL_MS, the time it stays on the phone.

const pad = (n: number) => String(n).padStart(2, '0');
const LOST_AT_START = 4 * 3600 + 22 * 60 + 20;

export const PauseHomeScreen = ({ still }: PauseScreenProps) => {
  const [lost, setLost] = React.useState(LOST_AT_START);
  React.useEffect(() => {
    if (still) return;
    const id = setInterval(() => setLost((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [still]);
  return (
    <PauseCanvas tab="home" still={still}>
      <div className="pz-body">
        <div className="pz-grow pz-body pz-center" style={{ padding: 0 }}>
          <div className="pz-home-ring">
            <span />
            <span />
          </div>
          <p className="pz-wordmark">PAUSE</p>
          <p className="pz-micro pz-red" style={{ marginTop: 10 }}>
            Tap pause to start
          </p>
        </div>
        <div style={{ textAlign: 'center', marginBottom: 26 }}>
          <p className="pz-micro">Time lost today</p>
          <p className="pz-counter" style={{ marginTop: 10 }}>
            {pad(Math.floor(lost / 3600))}h {pad(Math.floor(lost / 60) % 60)}m <span className="pz-red">{pad(lost % 60)}s</span>
          </p>
        </div>
        <div className="pz-card" style={{ marginBottom: 20 }}>
          <p className="pz-micro">Lifetime cost at this pace</p>
          <p style={{ marginTop: 8, fontSize: 18 }}>
            <span className="pz-red pz-b">11.3 years</span> on your phone
          </p>
        </div>
      </div>
    </PauseCanvas>
  );
};

const BREATH = [
  { phase: 'in', label: 'Breathe in', ms: 700 },
  { phase: 'hold', label: 'Hold', ms: 700 },
  { phase: 'out', label: 'Let go', ms: 700 },
] as const;

export const PauseBreatheScreen = ({ still }: PauseScreenProps) => {
  const started = useStarted(still);
  const [step, setStep] = React.useState(0);
  React.useEffect(() => {
    if (still) return;
    const id = setTimeout(() => setStep((s) => (s + 1) % BREATH.length), BREATH[step].ms);
    return () => clearTimeout(id);
  }, [still, step]);
  return (
    <PauseCanvas still={still}>
      <div className="pz-body pz-center">
        <div className="pz-breath" data-phase={started ? BREATH[step].phase : 'rest'}>
          <i />
          <i />
          <i />
          <b />
        </div>
        <p style={{ marginTop: 44, fontSize: 24, fontWeight: 500 }}>{BREATH[step].label}</p>
        <p className="pz-pill pz-micro" style={{ marginTop: 28 }}>
          Skip breathing
        </p>
      </div>
    </PauseCanvas>
  );
};

const MOODS = [
  { label: 'Energized', Icon: Zap },
  { label: 'Content', Icon: Smile },
  { label: 'Grateful', Icon: Heart },
  { label: 'Stressed', Icon: CloudLightning },
  { label: 'Drained', Icon: BatteryLow },
  { label: 'Restless', Icon: Wind },
];

export const PauseCheckInScreen = ({ still }: PauseScreenProps) => {
  const tapped = useStarted(still, 1300);
  return (
    <PauseCanvas still={still}>
      <div className="pz-body">
        <p className="pz-title" style={{ marginTop: 18 }}>
          How do you feel?
        </p>
        <p className="pz-2" style={{ marginTop: 8, marginBottom: 26, fontSize: 15 }}>
          Tap what fits right now
        </p>
        <div className="pz-moods">
          {MOODS.map(({ label, Icon }) => (
            <div key={label} className="pz-card pz-mood" data-on={label === 'Stressed' && tapped}>
              <Icon size={24} strokeWidth={1.5} />
              {label}
              {label === 'Stressed' && !still ? <em /> : null}
            </div>
          ))}
        </div>
        <div className="pz-grow" />
        <div className="pz-cta" data-on={tapped} style={{ marginBottom: 14 }}>
          Continue
        </div>
      </div>
    </PauseCanvas>
  );
};

// The countdown tiles: each number rolls up from 0 like an odometer and all four land together.
const COUNTDOWN = [
  { value: 11, unit: 'Yrs' },
  { value: 3, unit: 'Mo' },
  { value: 17, unit: 'Days' },
  { value: 4, unit: 'Hrs' },
];
const ODO_ROW = 36;
const SCHEDULE = [
  { name: 'Morning Focus', hours: '6:00 to 9:00 AM' },
  { name: 'Lunch Reset', hours: '12:00 to 1:00 PM' },
  { name: 'Dinner Present', hours: '6:30 to 8:00 PM', on: true },
  { name: 'Wind Down', hours: '9:30 PM to 6:00 AM' },
];

export const PauseCountdownScreen = ({ still }: PauseScreenProps) => {
  const started = useStarted(still);
  return (
    <PauseCanvas tab="pulse" still={still}>
      <div className="pz-body" style={{ gap: 12 }}>
        <p className="pz-title" style={{ marginTop: 10, marginBottom: 6, fontSize: 26 }}>
          Your Progress
        </p>
        <div className="pz-card" data-tone="red">
          <p className="pz-micro pz-red pz-b">Life countdown</p>
          <p className="pz-2" style={{ marginTop: 8, marginBottom: 14 }}>
            At your current screen time rate:
          </p>
          <div className="pz-tiles">
            {COUNTDOWN.map(({ value, unit }) => (
              <div key={unit} className="pz-tile">
                {still ? (
                  <p className="pz-odo">{value}</p>
                ) : (
                  <p className="pz-odo" aria-label={String(value)}>
                    <span aria-hidden="true" style={{ transform: `translateY(${started ? -value * ODO_ROW : 0}px)` }}>
                      {Array.from({ length: value + 1 }, (_, n) => (
                        <i key={n}>{n}</i>
                      ))}
                    </span>
                  </p>
                )}
                <p className="pz-micro" style={{ marginTop: 4, fontSize: 9 }}>
                  {unit}
                </p>
              </div>
            ))}
          </div>
          <p className="pz-2" style={{ marginTop: 14, fontSize: 13, textAlign: 'center' }}>
            of your remaining life will be spent on your phone
          </p>
        </div>
        <div className="pz-card" style={{ paddingBottom: 10 }}>
          <div className="pz-row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
            <p className="pz-b" style={{ fontSize: 15 }}>
              Smart lock schedule
            </p>
            <p className="pz-row pz-green" style={{ gap: 6, fontSize: 12, fontWeight: 500 }}>
              <span className="pz-dot" />
              Active
            </p>
          </div>
          {SCHEDULE.map(({ name, hours, on }, i) => (
            <div key={name} className="pz-row pz-sched pz-rise" data-on={Boolean(on)} style={{ animationDelay: `${0.5 + i * 0.1}s` }}>
              <span className="pz-grow">{name}</span>
              <span className={on ? undefined : 'pz-3'} style={{ fontSize: 12 }}>
                {hours}
              </span>
            </div>
          ))}
        </div>
      </div>
    </PauseCanvas>
  );
};

// App icons are plain coloured squares with a letter, never real logos.
const INTERCEPTED = [
  { app: 'Instagram', letter: 'I', color: '#D6336C', times: 5, ago: '23 min ago' },
  { app: 'TikTok', letter: 'T', color: '#0F9D94', times: 3, ago: '1h ago' },
  { app: 'Twitter/X', letter: 'X', color: '#3A3A3C', times: 2, ago: '2h ago' },
  { app: 'Reddit', letter: 'R', color: '#E8590C', times: 2, ago: '4h ago' },
];
const INTERCEPTED_TOTAL = INTERCEPTED.reduce((sum, row) => sum + row.times, 0);

export const PausePatternScreen = ({ still }: PauseScreenProps) => {
  const started = useStarted(still);
  const t = useProgress(still, 900, 250);
  return (
    <PauseCanvas tab="pulse" still={still}>
      <div className="pz-body" style={{ gap: 12 }}>
        <div className="pz-card" data-tone="purple" style={{ marginTop: 6, padding: 20 }}>
          <p className="pz-micro pz-purple pz-b">Pattern prediction</p>
          <p className="pz-2" style={{ marginTop: 10, fontSize: 15, lineHeight: 1.4 }}>
            Based on your patterns, you'll likely reach for your phone in
          </p>
          <p style={{ marginTop: 10, marginBottom: 16, fontSize: 46, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1 }}>22 minutes</p>
          <div className="pz-bar" data-tone="purple">
            <span style={{ transform: `scaleX(${started ? 0.82 : 0})` }} />
          </div>
          <p className="pz-row pz-micro pz-purple pz-pulse" style={{ marginTop: 10, gap: 6, justifyContent: 'flex-end', fontSize: 9 }}>
            <span className="pz-dot" />
            Trigger imminent
          </p>
        </div>
        <div className="pz-card" style={{ padding: '16px 18px 4px' }}>
          <div className="pz-row" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
            <p className="pz-micro">Apps intercepted today</p>
            <p className="pz-b" style={{ fontSize: 24, lineHeight: 1 }}>
              {Math.round(INTERCEPTED_TOTAL * (1 - Math.pow(1 - t, 3)))}
            </p>
          </div>
          {INTERCEPTED.map(({ app, letter, color, times, ago }, i) => (
            <div key={app} className="pz-row pz-app pz-slide" style={{ animationDelay: `${0.3 + i * 0.15}s` }}>
              <span className="pz-icon" style={{ background: color }}>
                {letter}
              </span>
              <span className="pz-grow">
                <span style={{ display: 'block', fontSize: 15, fontWeight: 500, lineHeight: 1.2 }}>{app}</span>
                <span className="pz-3" style={{ display: 'block', fontSize: 11 }}>
                  {ago}
                </span>
              </span>
              <span className="pz-2">{times}x</span>
              <Lock className="pz-red" size={15} strokeWidth={2} />
            </div>
          ))}
        </div>
      </div>
    </PauseCanvas>
  );
};

const CLARITY = 847;
const WINS = ['3 breathing sessions completed', 'No phone after 10 PM, 4 days'];

export const PauseProgressScreen = ({ still }: PauseScreenProps) => {
  const t = useProgress(still, 850, 100);
  const eased = 1 - Math.pow(1 - t, 3);
  return (
    <PauseCanvas tab="pulse" still={still}>
      <div className="pz-body" style={{ gap: 12 }}>
        <p className="pz-title" style={{ marginTop: 10, marginBottom: 6, fontSize: 26 }}>
          Your Progress
        </p>
        <div className="pz-card" data-tone="green" style={{ padding: 20 }}>
          <div className="pz-row" style={{ justifyContent: 'space-between' }}>
            <p className="pz-micro pz-green pz-b">Clarity score</p>
            <p className="pz-green pz-b" style={{ fontSize: 14 }}>
              +12%
            </p>
          </div>
          <p style={{ marginTop: 12, lineHeight: 1 }}>
            <span className="pz-b" style={{ fontSize: 64, letterSpacing: '-0.03em' }}>
              {Math.round(CLARITY * eased)}
            </span>
            <span className="pz-3" style={{ fontSize: 18 }}>
              {' '}
              /1000
            </span>
          </p>
          <div className="pz-row" style={{ justifyContent: 'space-between', marginTop: 12, marginBottom: 14, fontSize: 13 }}>
            <p className="pz-2">This week</p>
            <p className="pz-row" style={{ gap: 5 }}>
              <Flame className="pz-green" size={13} strokeWidth={2} />7 day streak
            </p>
          </div>
          <div className="pz-bar" data-tone="green">
            <span style={{ transform: `scaleX(${(CLARITY / 1000) * eased})`, transition: 'none' }} />
          </div>
        </div>
        <div className="pz-row" style={{ gap: 12, alignItems: 'stretch' }}>
          <div className="pz-card pz-grow">
            <p className="pz-b" style={{ fontSize: 28, lineHeight: 1.1 }}>
              4.2h
            </p>
            <p className="pz-2" style={{ marginTop: 4, fontSize: 13 }}>
              Screen time
            </p>
            <p className="pz-green" style={{ marginTop: 2, fontSize: 12 }}>
              down from 5.5h
            </p>
          </div>
          <div className="pz-card pz-grow">
            <p className="pz-b" style={{ fontSize: 28, lineHeight: 1.1 }}>
              47
            </p>
            <p className="pz-2" style={{ marginTop: 4, fontSize: 13 }}>
              Pauses taken
            </p>
          </div>
        </div>
        <div className="pz-card">
          <p className="pz-micro" style={{ marginBottom: 4 }}>
            This week's wins
          </p>
          {WINS.map((win, i) => (
            <div key={win} className="pz-row pz-rise" style={{ marginTop: 10, fontSize: 14, animationDelay: `${0.5 + i * 0.12}s` }}>
              <Check className="pz-green" size={16} strokeWidth={2} />
              {win}
            </div>
          ))}
        </div>
      </div>
    </PauseCanvas>
  );
};
