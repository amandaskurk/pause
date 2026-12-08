import type * as React from 'react';

import type { PauseScreenProps } from './canvas';
import { PauseBreatheScreen, PauseCountdownScreen, PauseHomeScreen, PausePatternScreen, PauseProgressScreen } from './screens';

export { PauseCanvas, type PauseScreenProps } from './canvas';
export * from './screens';

export interface PauseScreenEntry {
  id: string;
  /** Read out in place of the screen's contents when it is shown as a picture, for example inside a phone. */
  alt: string;
  Screen: React.ComponentType<PauseScreenProps>;
  /** Shown under the phone while this screen plays: a short bold label and one line. */
  caption: { label: string; line: string };
}

// The Pause app screens, built in code, in the order they play.
export const PAUSE_SCREENS: PauseScreenEntry[] = [
  { id: 'home', alt: 'Pause home screen with time lost today', Screen: PauseHomeScreen, caption: { label: 'Time lost, counted live', line: 'See what your phone takes from today.' } },
  { id: 'countdown', alt: 'Pause life countdown showing years of screen time ahead', Screen: PauseCountdownScreen, caption: { label: 'Your screen time, in years', line: 'See what your phone is on track to take.' } },
  { id: 'pattern', alt: 'Pause pattern prediction with apps intercepted today', Screen: PausePatternScreen, caption: { label: 'Predicts your next reach', line: 'Then locks the apps that pull you in.' } },
  { id: 'breathe', alt: 'Pause guided breathing screen', Screen: PauseBreatheScreen, caption: { label: 'A reset in under a minute', line: 'Breathe, then decide what to open.' } },
  { id: 'progress', alt: 'Pause progress screen with a clarity score', Screen: PauseProgressScreen, caption: { label: 'Progress you can see', line: 'Streaks, wins and a clarity score.' } },
];

// Time each screen stays up, in ms.
export const PAUSE_SCREEN_INTERVAL_MS = 2400;
