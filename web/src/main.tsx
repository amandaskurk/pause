import * as React from 'react';
import { createRoot } from 'react-dom/client';

import { PAUSE_SCREEN_INTERVAL_MS, PAUSE_SCREENS } from './pause-screens';
import { Phone3D } from './Phone3D';

const App = () => {
  const [index, setIndex] = React.useState(0);
  const { caption } = PAUSE_SCREENS[index];
  return (
    <main className="stage">
      <Phone3D screens={PAUSE_SCREENS} interval={PAUSE_SCREEN_INTERVAL_MS} onScreenChange={setIndex} />
      <p className="caption">
        <strong>{caption.label}</strong>
        {caption.line}
      </p>
    </main>
  );
};

createRoot(document.getElementById('root')!).render(<App />);
