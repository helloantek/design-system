import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsFileIcon, fileIconFor, type FileIconVariant } from './file-icon';
import { DsAttachment, DsAttachmentAction, DsAttachmentGroup, DsAttachmentIcon } from '../attachment/attachment';
import { DsButton } from '../button/button';
import { DsIcon } from '../slots/slots';
import { remix } from '../fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=1759-163672';

const meta = {
  title: 'Components/File Icon',
  decorators: [moduleMetadata({ imports: [DsFileIcon, DsAttachment, DsAttachmentGroup, DsAttachmentIcon, DsAttachmentAction, DsButton, DsIcon] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **File Icons** ([open in Figma](${FIGMA_URL})) for Angular: \`<svg dsFileIcon>\` with the same markup and \`ds-file-icon\` classes as the React FileIcon. \`variant\` (\`archive\` · \`file\` · \`document\` · \`spreadsheet\` · \`presentation\` · \`pdf\` · \`video\` · \`music\` · \`image\`), \`size\` (default 24 px) and \`title\` (without it the icon is decorative). \`fileIconFor(name)\` (from ds-core, re-exported) picks the variant for a file name; Attachment uses it when it has no icon. The outline follows the control-border token; the fills are Figma's illustration colours in both schemes.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const VARIANTS: FileIconVariant[] = ['archive', 'file', 'document', 'spreadsheet', 'presentation', 'pdf', 'video', 'music', 'image'];

type PlaygroundArgs = { variant: FileIconVariant; size: number };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { variant: 'pdf', size: 24 },
  argTypes: {
    variant: { name: 'Variant', control: 'select', options: VARIANTS },
    size: { name: 'Size', control: 'inline-radio', options: [16, 20, 24, 32, 40, 48, 64], description: 'Pixels; 16–40 are the Figma demo sizes' },
  },
  render: (args) => ({ props: args, template: `<svg dsFileIcon [variant]="variant" [size]="size" [title]="variant + ' file'"></svg>` }),
};

/** Figma demo "File Icon": files on a request, each with the icon for its type. */
export const Demo: StoryObj = {
  render: () => ({
    props: { names: ['acme-audit.pdf', 'acme-audit.pptx', 'acme-audit.zip', 'acme-audit.xlsx'], fileIconFor },
    template: `<div dsAttachmentGroup direction="column" aria-label="Files" style="width: min(320px, -32px + 100vw);">
      @for (name of names; track name) {
        <div dsAttachment style="width: 100%;" [title]="name" description="2.1 MB">
          <svg dsFileIcon dsAttachmentIcon [variant]="fileIconFor(name)"></svg>
          <button dsButton dsAttachmentAction variant="ghost" size="xs" [attr.aria-label]="'Download ' + name">${remix('download', 'dsIcon')}</button>
        </div>
      }
    </div>`,
  }),
};

/** Figma demo "Types": every variant. */
export const Types: StoryObj = {
  render: () => ({
    props: { VARIANTS },
    template: `<div style="display: flex; flex-wrap: wrap; gap: 32px;">
      @for (v of VARIANTS; track v) {
        <svg dsFileIcon [variant]="v" [title]="v"></svg>
      }
    </div>`,
  }),
};

/** Figma demo "Sizes": 40, 32, 24, 20 and 16 px. */
export const Sizes: StoryObj = {
  render: () => ({
    props: { sizes: [40, 32, 24, 20, 16] },
    template: `<div style="display: flex; align-items: center; gap: 32px;">
      @for (s of sizes; track s) {
        <svg dsFileIcon variant="archive" [size]="s" [title]="'Archive, ' + s + ' px'"></svg>
      }
    </div>`,
  }),
};

/** fileIconFor: the variant for a file name's extension (`file` when it is unknown). */
export const FromAFileName: StoryObj = {
  render: () => ({
    props: { names: ['quarterly-report.pdf', 'signups.csv', 'launch.key', 'notes.md', 'site-visit.mov', 'interview.m4a', 'whiteboard.png', 'backup.tar.gz', 'LICENSE'], fileIconFor },
    template: `<table style="border-collapse: collapse; color: var(--ds-foreground); font-family: var(--ds-font-sans); font-size: 13px;">
      <tbody>
        @for (name of names; track name) {
          <tr>
            <td style="padding: 4px 12px 4px 0px;"><svg dsFileIcon [variant]="fileIconFor(name)"></svg></td>
            <td style="padding: 4px 12px 4px 0px; font-family: var(--ds-font-mono);">{{ name }}</td>
            <td style="padding: 4px; color: var(--ds-muted-foreground);">{{ fileIconFor(name) }}</td>
          </tr>
        }
      </tbody>
    </table>`,
  }),
};

/** Light and Dark: the outline follows control-border; the illustration colours stay. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], VARIANTS },
    template: `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="display: flex; flex-wrap: wrap; gap: 24px; padding: 24px; background: var(--ds-background);">
          @for (v of VARIANTS; track v) {
            <svg dsFileIcon [variant]="v" [size]="32"></svg>
          }
        </div>
      }
    </div>`,
  }),
};
