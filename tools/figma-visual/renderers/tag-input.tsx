import { TagInput } from '@helloantek/ds-react';
import { RiMailLine } from '@remixicon/react';
import { emailError, INVITE, LABEL_VALUES, LABELS_FIELD, PEOPLE, TEN } from '../../../packages/react/src/TagInput/TagInput.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Tag Input" (6729:11887) to code: the four state cards, 420 px wide. The card is the
// draft's frame around the fields (the page's form), drawn here with the card tokens.
export const renderTagInput: Renderer = (p) => {
  const invite = { ...INVITE, icon: <RiMailLine />, validate: emailError };
  return (
    <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
      <div className="tag-card" style={{ width: 420, borderRadius: 'var(--ds-radius-xl)', background: 'var(--ds-card)', boxShadow: 'inset 0 0 0 1px var(--ds-border)' }}>
        <div className="tag-body" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 20 }}>
        {p.State === 'A wrong value' ? (
          <TagInput {...invite} defaultValues={['maya@acme.com', 'jonas@acme']} />
        ) : p.State === 'A duplicate' ? (
          <TagInput {...invite} defaultValues={PEOPLE} defaultText="jonas@acme.com" defaultDuplicate="jonas@acme.com" />
        ) : p.State === 'At the limit' ? (
          <TagInput {...invite} defaultValues={TEN} />
        ) : (
          <>
            <TagInput {...invite} defaultValues={PEOPLE} defaultText="ana@ac" />
            <TagInput {...LABELS_FIELD} defaultValues={LABEL_VALUES} />
          </>
        )}
        </div>
      </div>
    </div>
  );
};
