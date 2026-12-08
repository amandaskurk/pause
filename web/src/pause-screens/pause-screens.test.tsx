import { renderToString } from 'react-dom/server';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { PAUSE_SCREENS } from './index';

const BANNED = /nervous system|mental|dopamine|cortisol|anxi|sleep quality|neural|brain|therap|medical|health/i;

const visibleText = (html: string) =>
  html
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/<!--.*?-->/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');

const textOf = (id: string) => {
  const { Screen } = PAUSE_SCREENS.find((screen) => screen.id === id)!;
  return visibleText(renderToString(<Screen still />));
};

// React warns about useLayoutEffect in server rendering, which is expected here.
beforeAll(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('Pause screens', () => {
  it.each(PAUSE_SCREENS)('$id makes no health claims', ({ id, alt, caption }) => {
    expect(`${alt} ${caption.label} ${caption.line} ${textOf(id)}`).not.toMatch(BANNED);
  });

  it('shows final values when motion is reduced', () => {
    expect(textOf('progress')).toContain('847 /1000');
    expect(textOf('countdown')).toContain('11 Yrs 3 Mo 17 Days 4 Hrs');
    expect(textOf('pattern')).toContain('Apps intercepted today 12');
  });
});
