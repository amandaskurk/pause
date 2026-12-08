// The host page loads DM Sans (400, 500, 700).
export const PAUSE_CANVAS_WIDTH = 390;
export const PAUSE_CANVAS_HEIGHT = 844;

export const PAUSE_SCREEN_STYLES = `
.pz-fit { position: absolute; inset: 0; overflow: hidden; background: #000; }
.pz { --pz-red: #E4322B; --pz-green: #34C759; --pz-purple: #9B8CFF; position: absolute; top: 0; left: 0; width: 390px; transform-origin: 0 0; display: flex; flex-direction: column; background: #000; color: #fff; font-family: 'DM Sans', system-ui, sans-serif; font-size: 14px; font-weight: 400; line-height: 1.35; letter-spacing: 0; text-align: left; -webkit-font-smoothing: antialiased; font-variant-numeric: tabular-nums; }
.pz *, .pz *::before, .pz *::after { box-sizing: border-box; margin: 0; padding: 0; }
.pz svg { display: block; flex: none; }
.pz-status { flex: none; height: 58px; display: flex; align-items: center; justify-content: space-between; padding: 0 28px 0 36px; font-size: 15px; font-weight: 700; }
.pz-status-icons { display: flex; align-items: center; gap: 6px; }
.pz-body { flex: 1; min-height: 0; display: flex; flex-direction: column; padding: 14px 22px 0; }
.pz-center { align-items: center; justify-content: center; text-align: center; }
.pz-tabs { flex: none; display: flex; justify-content: space-around; padding: 12px 10px 4px; border-top: 1px solid rgb(255 255 255 / 0.08); }
.pz-tab { width: 76px; display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 9px; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase; color: rgb(255 255 255 / 0.3); }
.pz-tab[data-on="true"] { color: #fff; }
.pz-homebar { flex: none; height: 30px; display: flex; align-items: center; justify-content: center; }
.pz-homebar span { width: 134px; height: 5px; border-radius: 99px; background: #fff; }
.pz-micro { font-size: 10px; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase; color: rgb(255 255 255 / 0.5); }
.pz-red { color: var(--pz-red); }
.pz-green { color: var(--pz-green); }
.pz-2 { color: rgb(255 255 255 / 0.5); }
.pz-3 { color: rgb(255 255 255 / 0.3); }
.pz-b { font-weight: 700; }
.pz-card { background: #0B0B0B; border: 1px solid rgb(255 255 255 / 0.08); border-radius: 14px; padding: 18px; }
.pz-title { font-size: 28px; font-weight: 700; letter-spacing: -0.01em; line-height: 1.15; }
.pz-row { display: flex; align-items: center; gap: 10px; }
.pz-grow { flex: 1; min-width: 0; }
.pz-bar { height: 3px; border-radius: 99px; background: rgb(255 255 255 / 0.08); overflow: hidden; }
.pz-bar span { display: block; height: 100%; border-radius: 99px; background: var(--pz-red); transform-origin: 0 50%; transition: transform 0.9s cubic-bezier(0.22, 0.61, 0.36, 1); }
.pz-bar[data-tone="green"] { height: 6px; background: rgb(52 199 89 / 0.15); }
.pz-bar[data-tone="green"] span { background: var(--pz-green); transition-duration: 1.4s; }
.pz-pill { display: inline-flex; align-items: center; gap: 6px; border: 1px solid rgb(255 255 255 / 0.1); border-radius: 99px; padding: 9px 18px; }
.pz-rise { animation: pz-rise 0.5s both ease-out; }
.pz[data-still="true"] .pz-rise, .pz[data-still="true"] .pz-slide, .pz[data-still="true"] .pz-pulse { animation: none; }

.pz-home-ring { width: 136px; height: 136px; border-radius: 50%; border: 1px solid rgb(255 255 255 / 0.1); display: flex; align-items: center; justify-content: center; gap: 13px; animation: pz-ring 3.2s ease-in-out infinite; }
.pz-home-ring span { width: 13px; height: 44px; border-radius: 3px; background: #fff; }
.pz-wordmark { margin-top: 26px; padding-left: 0.42em; font-size: 22px; font-weight: 500; letter-spacing: 0.42em; }
.pz-counter { font-size: 40px; font-weight: 500; letter-spacing: -0.01em; line-height: 1.1; }

.pz-breath { position: relative; width: 264px; height: 264px; display: flex; align-items: center; justify-content: center; }
.pz-breath i { position: absolute; border-radius: 50%; border: 1px solid var(--pz-red); transform: scale(0.7); transition: transform 0.7s ease-in-out; }
.pz-breath i:nth-child(1) { inset: 76px; opacity: 0.7; }
.pz-breath i:nth-child(2) { inset: 38px; opacity: 0.4; }
.pz-breath i:nth-child(3) { inset: 0; opacity: 0.2; }
.pz-breath[data-phase="in"] i, .pz-breath[data-phase="hold"] i { transform: scale(1); }
.pz-breath b { width: 18px; height: 18px; border-radius: 50%; background: var(--pz-red); }

.pz-moods { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.pz-mood { position: relative; height: 132px; display: flex; flex-direction: column; justify-content: space-between; font-size: 15px; font-weight: 500; transition: background-color 0.35s ease, border-color 0.35s ease; }
.pz-mood[data-on="true"] { background: rgb(228 50 43 / 0.15); border-color: var(--pz-red); }
.pz-mood em { position: absolute; right: 22px; bottom: 30px; width: 34px; height: 34px; border-radius: 50%; background: rgb(255 255 255 / 0.3); border: 1px solid rgb(255 255 255 / 0.55); opacity: 0; animation: pz-tap 0.8s 0.8s ease-out both; }
.pz-cta { height: 52px; border-radius: 99px; display: flex; align-items: center; justify-content: center; font-size: 15px; font-weight: 700; background: rgb(255 255 255 / 0.08); color: rgb(255 255 255 / 0.3); transition: background-color 0.35s ease, color 0.35s ease; }
.pz-cta[data-on="true"] { background: #fff; color: #000; }

.pz-app { height: 54px; font-size: 14px; border-top: 1px solid rgb(255 255 255 / 0.08); }

.pz-purple { color: var(--pz-purple); }
.pz-card[data-tone="red"] { background: rgb(228 50 43 / 0.1); border-color: rgb(228 50 43 / 0.45); }
.pz-card[data-tone="green"] { background: rgb(52 199 89 / 0.08); border-color: rgb(52 199 89 / 0.3); }
.pz-card[data-tone="purple"] { background: rgb(155 140 255 / 0.08); border-color: rgb(155 140 255 / 0.32); }
.pz-bar[data-tone="purple"] { height: 6px; background: rgb(155 140 255 / 0.15); }
.pz-bar[data-tone="purple"] span { background: var(--pz-purple); }
.pz-dot { flex: none; width: 7px; height: 7px; border-radius: 50%; background: currentColor; }
.pz-tiles { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.pz-tile { padding: 12px 0 10px; border-radius: 10px; background: #111; border: 1px solid rgb(255 255 255 / 0.06); text-align: center; }
.pz-odo { height: 36px; overflow: hidden; font-size: 32px; font-weight: 700; line-height: 36px; letter-spacing: -0.02em; }
.pz-odo span { display: block; transition: transform 1.1s cubic-bezier(0.16, 1, 0.3, 1) 0.15s; }
.pz-odo i { display: block; height: 36px; font-style: normal; }
.pz-sched { height: 40px; padding: 0 10px; border-radius: 9px; font-size: 14px; }
.pz-sched[data-on="true"] { background: rgb(52 199 89 / 0.14); color: var(--pz-green); font-weight: 500; }
.pz-icon { flex: none; width: 32px; height: 32px; border-radius: 9px; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; color: #fff; }
.pz-slide { animation: pz-slide 0.4s both cubic-bezier(0.22, 0.61, 0.36, 1); }
.pz-pulse { animation: pz-pulse 0.9s ease-in-out infinite; }

@keyframes pz-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
@keyframes pz-slide { from { opacity: 0; transform: translateX(28px); } to { opacity: 1; transform: none; } }
@keyframes pz-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
@keyframes pz-ring { 0%, 100% { box-shadow: 0 0 0 0 rgb(255 255 255 / 0.06); } 50% { box-shadow: 0 0 0 14px rgb(255 255 255 / 0); } }
@keyframes pz-tap { 0% { opacity: 0; transform: scale(1.5); } 45% { opacity: 1; transform: scale(1); } 70% { opacity: 1; transform: scale(0.8); } 100% { opacity: 0; transform: scale(0.8); } }
.pz[data-still="true"] .pz-home-ring { animation: none; }
.pz[data-still="true"] .pz-breath i, .pz[data-still="true"] .pz-bar span, .pz[data-still="true"] .pz-mood, .pz[data-still="true"] .pz-cta { transition: none; }
@media (prefers-reduced-motion: reduce) {
  .pz .pz-rise, .pz .pz-slide, .pz .pz-pulse, .pz .pz-home-ring, .pz .pz-mood em { animation: none; }
  .pz .pz-breath i, .pz .pz-bar span, .pz .pz-odo span, .pz .pz-mood, .pz .pz-cta { transition: none; }
}
`;
