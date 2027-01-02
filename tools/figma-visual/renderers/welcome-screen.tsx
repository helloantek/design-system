import { Welcome, type WelcomeScreenMoment } from '../../../packages/react/src/WelcomeScreen/WelcomeScreen.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Welcome Screen" (8472:19465) to code: 640 px cards.
export const renderWelcomeScreen: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 640 }}>
      <Welcome moment={p.State as WelcomeScreenMoment} />
    </div>
  </div>
);
