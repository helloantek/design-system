import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsBubble, DsBubbleGroup, DsBubbleReactions } from './bubble';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=343-2';

const meta = {
  title: 'Components/Bubble',
  decorators: [moduleMetadata({ imports: [DsBubble, DsBubbleGroup, DsBubbleReactions] })],
  parameters: {
    docs: {
      description: {
        component: `Sort UI 2.0 **Bubble** and **Bubble Reactions** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsBubble>\` and \`<div dsBubbleGroup>\` render the same markup and \`ds-bubble\` classes as the React Bubble. \`variant\`, \`align\` (or the group's), reactions marked \`dsBubbleReactions\` on a corner (\`reactionsPlacement\`), \`collapsible\` with Show more; the group stacks one sender's bubbles with an optional \`footer\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The React stories' inline styles, written as the CSSOM serialises them.
const column = (gap: number) => `style="width: min(448px, -32px + 100vw); display: flex; flex-direction: column; gap: ${gap}px;"`;

type PlaygroundArgs = { variant: 'default' | 'muted' | 'ghost' | 'destructive'; align: 'start' | 'end'; text: string; reactions: string };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { variant: 'default', align: 'start', text: 'This bubble is aligned to the start. This is the default alignment.', reactions: '' },
  argTypes: {
    variant: { name: 'Variant', control: 'inline-radio', options: ['default', 'muted', 'ghost', 'destructive'] },
    align: { name: 'Align', control: 'inline-radio', options: ['start', 'end'] },
    text: { name: 'Text' },
    reactions: { name: 'Reactions', description: 'Empty hides them' },
  },
  render: (args) => ({
    props: args,
    template: `<div ${column(0)}><div dsBubbleGroup [align]="align"><div dsBubble [variant]="variant" [reactions]="reactions || undefined">{{ text }}</div></div></div>`,
  }),
};

/** Figma demo "Bubble": a conversation in groups, theirs muted at the start and yours on the card at the end, with reactions and a read receipt. */
export const Demo: StoryObj = {
  render: () => ({
    template: `<div ${column(32)} role="log" aria-label="Release chat">
      <div dsBubbleGroup>
        <div dsBubble variant="muted">Morning! Is the 2.4 build ready?</div>
        <div dsBubble variant="muted"><span dsBubbleReactions aria-label="Heart eyes">😍</span>QA signed off on the new checkout, so we can ship today if it is.</div>
      </div>
      <div dsBubbleGroup align="end">
        <div dsBubble>Almost, it is uploading now</div>
        <div dsBubble>The Android build should reach the store in about ten minutes.</div>
        <div dsBubble>iOS already passed review overnight, so both versions can go live together. I will post the release notes in the launch channel as soon as they are out.</div>
      </div>
      <div dsBubbleGroup>
        <div dsBubble variant="muted"><span dsBubbleReactions aria-label="Lightning">⚡</span>Perfect, ship it!</div>
      </div>
      <div dsBubbleGroup align="end" footer="Sent 9:51 AM · Read by Mira"><div dsBubble>Rolling out now</div></div>
    </div>`,
  }),
};

/** Figma demo "Variants": Default, Muted, Destructive and Ghost. */
export const Variants: StoryObj = {
  render: () => ({
    template: `<div ${column(24)}>
      <div dsBubbleGroup align="end"><div dsBubble>Your order is on its way and should arrive before 6 PM today.</div></div>
      <div dsBubbleGroup><div dsBubble variant="muted">Sure, I have added a note for the courier to leave it at reception.</div></div>
      <div dsBubbleGroup align="end"><div dsBubble variant="destructive">The payment for your last order failed. Update your card to retry.</div></div>
      <div dsBubbleGroup><div dsBubble variant="ghost">Here is a summary of your order: two items ship from our Berlin warehouse today and the third arrives separately on Thursday. You can track both parcels from the Orders page, and we will email you when each one is out for delivery.</div></div>
    </div>`,
  }),
};

/** Figma demo "Alignment": theirs at the start, yours at the end. */
export const Alignment: StoryObj = {
  render: () => ({
    template: `<div ${column(24)}>
      <div dsBubbleGroup><div dsBubble variant="muted">Did the new pricing page go live with this morning's deploy?</div></div>
      <div dsBubbleGroup align="end"><div dsBubble>Yes, it shipped together with the annual plans and the new FAQ.</div></div>
    </div>`,
  }),
};

/** Figma demo "Reactions": on the bottom or top corner, several with a count, or a short reply. */
export const Reactions: StoryObj = {
  render: () => ({
    template: `<div ${column(32)}>
      <div dsBubbleGroup><div dsBubble variant="muted" reactions="🎉">We just passed 10,000 active users, two weeks earlier than planned!</div></div>
      <div dsBubbleGroup align="end"><div dsBubble reactions="🚀">Amazing work! Let's celebrate at Friday's all-hands with the whole team.</div></div>
      <div dsBubbleGroup><div dsBubble variant="muted" reactionsPlacement="top-start"><span dsBubbleReactions>😍🙏</span><span dsBubbleReactions>+2</span>The new onboarding flow cut drop-off during sign-up by almost half.</div></div>
      <div dsBubbleGroup align="end"><div dsBubble reactionsPlacement="top-start" reactions="👍">Let's share these numbers in next week's investor update.</div></div>
      <div dsBubbleGroup><div dsBubble variant="destructive" reactions="Yes run it">Are you sure I can run this command?</div></div>
    </div>`,
  }),
};

/** Figma demo "Long message": the first eight lines, then "Show more". */
export const LongMessage: StoryObj = {
  render: () => ({
    template: `<div ${column(24)}>
      <div dsBubbleGroup><div dsBubble variant="muted">Can you sum up what changed in the 2.4 release for our customers?</div></div>
      <div dsBubbleGroup align="end"><div dsBubble collapsible>Version 2.4 brings a faster checkout, saved payment methods and a redesigned order history. We fixed the sync issue that duplicated items in carts on slow connections, trimmed the app size by 18% and added offline access to your last 50 orders. Push notifications now group by order, so a busy day no longer floods your lock screen. The full changelog lists everything else, including new accessibility settings, dark mode refinements and support for the latest OS versions on both platforms.</div></div>
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'] },
    template: `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: flex; flex-direction: column; gap: 24px;">
          <div dsBubbleGroup><div dsBubble variant="muted" reactions="👍">Is the deploy done?</div></div>
          <div dsBubbleGroup align="end" footer="Read"><div dsBubble>Yes, all green.</div><div dsBubble variant="destructive">One migration needs a retry.</div></div>
          <div dsBubble variant="ghost">A ghost bubble is plain text across the width, for long answers.</div>
        </div>
      }
    </div>`,
  }),
};
