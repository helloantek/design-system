import { fileProblem, formatFileSize, type UploadStatus } from '@helloantek/ds-core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { Dropzone, type DropzoneFile } from './Dropzone';
import { ACCEPT, DRAGGING, HINT, MAX_BYTES, SOME_FAILED, UPLOADING } from './Dropzone.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6727-11742';

const meta = {
  title: 'Patterns/Dropzone',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Dropzone** ([open in Figma](${FIGMA_URL})): an area to drop files on or **browse** for them (\`onFiles\`), with the types and the size limit under it (\`hint\`, \`accept\`). It lights up while files hang over it and says how many are coming. Every file (\`files\`) gets a row (Attachment) with its type icon and size, and a bar with the time left while it uploads; a file that fails says why and offers **Retry** (\`onRetry\`), × removes a row (\`onRemove\`), and the footer counts what is done with **Cancel** (\`onCancel\`) or **Clear** (\`onClear\`). The upload itself is yours; \`fileProblem\`, \`formatFileSize\` and \`uploadCounts\` come from \`@helloantek/ds-core\`.

**When to use:** uploading documents, images or media – attachments, imports, asset libraries – often several at once, where people want to see what is done, running or failed.
**When not to use:** huge uploads that run for minutes in the background (show them in a transfer panel), or a single small file in a form (a file input is enough).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 460 }}>{node}</div>;

/** Drop or pick files: a pretend upload that finishes at once (one over the limit fails); Retry finishes too. */
function Demo({ initial = [] as DropzoneFile[] }) {
  const [files, setFiles] = useState<DropzoneFile[]>(initial);
  return (
    <Dropzone
      files={files}
      hint={HINT}
      accept={ACCEPT}
      onFiles={(picked) =>
        setFiles((all) => [
          ...all,
          ...picked.map((f, i) => {
            const problem = fileProblem(f, { maxBytes: MAX_BYTES });
            return { id: `${all.length + i}-${f.name}`, name: f.name, size: f.size, status: (problem ? 'failed' : 'done') as UploadStatus, error: problem === 'size' ? `Too large – max ${formatFileSize(MAX_BYTES)}` : undefined };
          }),
        ])
      }
      onRemove={(id) => setFiles((all) => all.filter((f) => f.id !== id))}
      onRetry={(id) => setFiles((all) => all.map((f) => (f.id === id ? { ...f, status: 'done' as UploadStatus, error: undefined, retry: undefined } : f)))}
      onCancel={() => setFiles((all) => all.filter((f) => f.status === 'done' || f.status === 'failed'))}
      onClear={() => setFiles([])}
    />
  );
}

/** Drop files on it or browse; Retry the one whose connection dropped. */
export const Playground: StoryObj = {
  render: () => box(<Demo initial={SOME_FAILED} />),
};

/** Figma's Empty: drop or browse, with the limits. */
export const Empty: StoryObj = {
  render: () => box(<Dropzone hint={HINT} accept={ACCEPT} />),
};

/** Figma's Dragging over: it lights up and names what is coming. */
export const DraggingOver: StoryObj = {
  render: () => box(<Dropzone hint={HINT} accept={ACCEPT} dragging={DRAGGING} />),
};

/** Figma's Uploading: a bar and the time left per file. */
export const Uploading: StoryObj = {
  render: () => box(<Dropzone hint={HINT} accept={ACCEPT} files={UPLOADING} />),
};

/** Figma's Some failed: why, and Retry. */
export const SomeFailed: StoryObj = {
  render: () => box(<Dropzone hint={HINT} accept={ACCEPT} files={SOME_FAILED} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 460px)', gap: 40, alignItems: 'start' }}>
          <Dropzone hint={HINT} files={UPLOADING} />
          <Dropzone hint={HINT} dragging={DRAGGING} />
        </div>
      ))}
    </div>
  ),
};

