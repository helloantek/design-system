import { Dropzone } from '@helloantek/ds-react';
import { ACCEPT, DRAGGING, HINT, SOME_FAILED, UPLOADING } from '../../../packages/react/src/Dropzone/Dropzone.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Dropzone" (6727:11742) to code: the four state cards, 460 px wide.
export const renderDropzone: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 460 }}>
      {p.State === 'Dragging over' ? (
        <Dropzone hint={HINT} accept={ACCEPT} dragging={DRAGGING} />
      ) : p.State === 'Uploading' ? (
        <Dropzone hint={HINT} accept={ACCEPT} files={UPLOADING} />
      ) : p.State === 'Some failed' ? (
        <Dropzone hint={HINT} accept={ACCEPT} files={SOME_FAILED} />
      ) : (
        <Dropzone hint={HINT} accept={ACCEPT} />
      )}
    </div>
  </div>
);
