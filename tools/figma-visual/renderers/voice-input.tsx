import { Voice } from '../../../packages/react/src/VoiceInput/VoiceInput.fixtures';
import type { VoiceInputState } from '../../../packages/react/src/VoiceInput/VoiceInput';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Voice Input" (8474:19772) to code: 500 px cards.
export const renderVoiceInput: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 500 }}>
      <Voice moment={p.State as VoiceInputState} />
    </div>
  </div>
);
